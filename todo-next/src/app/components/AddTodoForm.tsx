'use client'

import { useState } from 'react'

export default function AddTodoForm({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setText('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="할 일을 입력하세요..."
        className="flex-1 rounded-2xl border border-zinc-200 bg-white px-5 py-3 text-sm text-zinc-900 shadow-sm placeholder-zinc-400 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-600 dark:focus:border-violet-600 dark:focus:ring-violet-950/40"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="rounded-2xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        추가
      </button>
    </form>
  )
}
