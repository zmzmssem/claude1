import { isValidObjectId } from 'mongoose'
import { connectDB } from '@/lib/mongodb'
import { Conversation } from '@/lib/models/conversation'

export async function GET() {
  await connectDB()
  const conversations = await Conversation.find({}, 'title createdAt updatedAt')
    .sort({ updatedAt: -1 })
    .limit(50)
  return Response.json(conversations)
}

export async function DELETE(req: Request) {
  let id: string
  try {
    const body = await req.json()
    id = body.id
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!isValidObjectId(id)) {
    return Response.json({ error: 'Invalid id' }, { status: 400 })
  }

  await connectDB()
  await Conversation.findByIdAndDelete(id)
  return Response.json({ ok: true })
}
