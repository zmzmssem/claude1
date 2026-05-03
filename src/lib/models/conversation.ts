import mongoose, { Schema, model, models } from 'mongoose'

export interface IImageData {
  data: string
  mediaType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
}

export interface IMessage {
  role: 'user' | 'assistant'
  content: string
  images?: IImageData[]
  createdAt: Date
}

export interface IConversation {
  _id: mongoose.Types.ObjectId
  title: string
  messages: IMessage[]
  createdAt: Date
  updatedAt: Date
}

const ImageDataSchema = new Schema<IImageData>(
  {
    data: { type: String, required: true },
    mediaType: {
      type: String,
      enum: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      required: true,
    },
  },
  { _id: false }
)

const MessageSchema = new Schema<IMessage>({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  images: { type: [ImageDataSchema], default: undefined },
  createdAt: { type: Date, default: Date.now },
})

const ConversationSchema = new Schema<IConversation>(
  {
    title: { type: String, default: '새 대화' },
    messages: [MessageSchema],
  },
  { timestamps: true }
)

export const Conversation =
  models.Conversation ?? model<IConversation>('Conversation', ConversationSchema)
