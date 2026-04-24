'use client'

import { useState, useEffect } from 'react'
import type { Todo } from '@/lib/todos'
import AddTodoForm from '@/app/components/AddTodoForm'

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('todos')
    if (saved) setTodos(JSON.parse(saved))
  }, [])

  function save(next: Todo[]) {
    setTodos(next)
    localStorage.setItem('todos', JSON.stringify(next))
  }

  function addTodo(text: string) {
    save([
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
      ...todos,
    ])
  }

  function toggleTodo(id: string) {
    save(todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function deleteTodo(id: string) {
    save(todos.filter((t) => t.id !== id))
  }

  function clearCompleted() {
    save(todos.filter((t) => !t.completed))
  }

  const doneCount = todos.filter((t) => t.completed).length
  const remaining = todos.length - doneCount

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-violet-950">
      <main className="mx-auto flex min-h-screen max-w-xl flex-col px-4 py-14">

        {/* Header */}
        <div className="mb-10">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-violet-400">My Tasks</p>
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            김지현의 할 일 목록
          </h1>
          {todos.length > 0 && (
            <div className="mt-3 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                남은 일 {remaining}개
              </span>
              {doneCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  완료 {doneCount}개
                </span>
              )}
            </div>
          )}
        </div>

        {/* Add form */}
        <div className="mb-6">
          <AddTodoForm onAdd={addTodo} />
        </div>

        {/* Todo list */}
        {todos.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-violet-200 bg-white/60 py-20 backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-800/30">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 dark:bg-violet-900/30">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-violet-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">할 일이 없습니다</p>
            <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-600">위에서 새로운 할 일을 추가해보세요!</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className={`group flex items-center gap-4 rounded-2xl border px-5 py-4 shadow-sm transition-all duration-200 ${
                  todo.completed
                    ? 'border-zinc-100 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-800/30'
                    : 'border-zinc-100 bg-white hover:border-violet-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-800'
                }`}
              >
                {/* Toggle */}
                <button
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.completed ? '완료 취소' : '완료 처리'}
                  className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200"
                  style={{
                    borderColor: todo.completed ? '#8b5cf6' : '#d1d5db',
                    backgroundColor: todo.completed ? '#8b5cf6' : 'transparent',
                  }}
                >
                  {todo.completed && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5 text-white"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>

                {/* Text */}
                <span
                  className={`flex-1 text-sm font-medium leading-snug transition-colors duration-200 ${
                    todo.completed
                      ? 'text-zinc-400 line-through dark:text-zinc-600'
                      : 'text-zinc-800 dark:text-zinc-100'
                  }`}
                >
                  {todo.text}
                </span>

                {/* Delete */}
                <button
                  onClick={() => deleteTodo(todo.id)}
                  aria-label="삭제"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300 opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 dark:text-zinc-600 dark:hover:bg-red-950 dark:hover:text-red-400"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Footer actions */}
        {doneCount > 0 && (
          <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <p className="text-xs text-zinc-400">{doneCount}개 완료됨</p>
            <button
              onClick={clearCompleted}
              className="text-xs font-medium text-zinc-400 underline-offset-2 transition hover:text-red-500 hover:underline dark:text-zinc-600 dark:hover:text-red-400"
            >
              완료된 항목 모두 삭제
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
