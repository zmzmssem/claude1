import Anthropic from '@anthropic-ai/sdk'
import { isValidObjectId } from 'mongoose'
import { connectDB } from '@/lib/mongodb'
import { Conversation } from '@/lib/models/conversation'
import type { IImageData } from '@/lib/models/conversation'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const
type AllowedMediaType = typeof ALLOWED_TYPES[number]

async function fileToImageData(file: File): Promise<IImageData> {
  const mediaType = file.type as AllowedMediaType
  const buffer = await file.arrayBuffer()
  const data = Buffer.from(buffer).toString('base64')
  return { data, mediaType }
}

function buildContent(text: string, images: IImageData[]): Anthropic.MessageParam['content'] {
  if (images.length === 0) return text
  return [
    ...images.map((img) => ({
      type: 'image' as const,
      source: { type: 'base64' as const, media_type: img.mediaType, data: img.data },
    })),
    { type: 'text' as const, text },
  ]
}

export async function POST(req: Request) {
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return new Response('Invalid request body', { status: 400 })
  }

  const message = (formData.get('message') as string | null)?.trim()
  const conversationId = formData.get('conversationId') as string | null
  const imageFiles = formData.getAll('images') as File[]

  if (!message) {
    return new Response('메시지가 비어 있습니다.', { status: 400 })
  }

  if (conversationId && !isValidObjectId(conversationId)) {
    return new Response('Invalid conversationId', { status: 400 })
  }

  const invalidFile = imageFiles.find(
    (f) => !ALLOWED_TYPES.includes(f.type as AllowedMediaType) || f.size > 5 * 1024 * 1024
  )
  if (invalidFile) {
    return new Response('지원하지 않는 파일이거나 크기가 5MB를 초과합니다.', { status: 400 })
  }

  const images = await Promise.all(imageFiles.map(fileToImageData))

  await connectDB()

  const conversation = conversationId
    ? await Conversation.findById(conversationId)
    : await Conversation.create({ title: message.slice(0, 40), messages: [] })

  if (!conversation) {
    return new Response('대화를 찾을 수 없습니다.', { status: 404 })
  }

  conversation.messages.push({
    role: 'user',
    content: message,
    images: images.length > 0 ? images : undefined,
    createdAt: new Date(),
  })

  const history: Anthropic.MessageParam[] = conversation.messages.map(
    (m: { role: string; content: string; images?: IImageData[] }) => ({
      role: m.role as 'user' | 'assistant',
      content: buildContent(m.content, m.images ?? []),
    })
  )

  const stream = await anthropic.messages.stream({
    model: process.env.CLAUDE_MODEL ?? 'claude-sonnet-4-6',
    max_tokens: 4096,
    messages: history,
  })

  let assistantText = ''

  const readable = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder()
      try {
        controller.enqueue(
          enc.encode(
            `data: ${JSON.stringify({ conversationId: conversation._id.toString() })}\n\n`
          )
        )

        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            assistantText += chunk.delta.text
            controller.enqueue(
              enc.encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`)
            )
          }
        }

        conversation.messages.push({
          role: 'assistant',
          content: assistantText,
          createdAt: new Date(),
        })
        await conversation.save()

        controller.enqueue(enc.encode('data: [DONE]\n\n'))
        controller.close()
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Stream error'
        controller.enqueue(enc.encode(`data: ${JSON.stringify({ error: message })}\n\n`))
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
