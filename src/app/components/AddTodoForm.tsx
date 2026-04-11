'use client'

import { useRef } from 'react'

export default function AddTodoForm({ onAdd }: { onAdd: (text: string) => void }) {
  const ref = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = (data.get('text') as string)?.trim()
    if (!text) return
    onAdd(text)
    ref.current?.reset()
  }

  return (
    <form ref={ref} onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        name="text"
        placeholder="새 할 일을 입력하세요..."
        required
        autoComplete="off"
        className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-800 placeholder-zinc-400 shadow-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-violet-500 dark:focus:ring-violet-900/30"
      />
      <button
        type="submit"
        className="flex items-center gap-1.5 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-600 active:scale-95"
      >
        <span>추가</span>
      </button>
    </form>
  )
}
