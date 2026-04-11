export type Todo = {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

// In-memory store: persists while the server process is running
const store: Todo[] = []

export function getTodos(): Todo[] {
  return [...store].sort((a, b) => b.createdAt - a.createdAt)
}

export function addTodo(text: string): void {
  store.push({ id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() })
}

export function toggleTodo(id: string): void {
  const todo = store.find((t) => t.id === id)
  if (todo) todo.completed = !todo.completed
}

export function deleteTodo(id: string): void {
  const idx = store.findIndex((t) => t.id === id)
  if (idx !== -1) store.splice(idx, 1)
}
