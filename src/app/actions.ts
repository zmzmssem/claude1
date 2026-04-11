'use server'

import { revalidatePath } from 'next/cache'
import { addTodo, toggleTodo, deleteTodo } from '@/lib/todos'

export async function addTodoAction(formData: FormData) {
  const text = (formData.get('text') as string)?.trim()
  if (!text) return
  addTodo(text)
  revalidatePath('/')
}

export async function toggleTodoAction(formData: FormData) {
  const id = formData.get('id') as string
  if (!id) return
  toggleTodo(id)
  revalidatePath('/')
}

export async function deleteTodoAction(formData: FormData) {
  const id = formData.get('id') as string
  if (!id) return
  deleteTodo(id)
  revalidatePath('/')
}
