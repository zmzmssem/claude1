import { getTodos } from '@/lib/todos'
import { toggleTodoAction, deleteTodoAction } from '@/app/actions'
import AddTodoForm from '@/app/components/AddTodoForm'

export default function Home() {
  const todos = getTodos()
  const doneCount = todos.filter((t) => t.completed).length

  return (
    <main className="flex min-h-screen flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            할 일 목록 ㅋㅋ
          </h1>
          {todos.length > 0 && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {doneCount} / {todos.length} 완료
            </p>
          )}
        </div>

        {/* Add form */}
        <div className="mb-6">
          <AddTodoForm />
        </div>

        {/* Todo list */}
        {todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-16 text-zinc-400 dark:border-zinc-700 dark:text-zinc-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mb-3 h-10 w-10"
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
            <p className="text-sm">할 일이 없습니다. 추가해보세요!</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className="flex items-center gap-3 rounded-xl border border-zinc-100 bg-white px-4 py-3 shadow-sm transition hover:border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
              >
                {/* Toggle */}
                <form action={toggleTodoAction}>
                  <input type="hidden" name="id" value={todo.id} />
                  <button
                    type="submit"
                    aria-label={todo.completed ? '완료 취소' : '완료 처리'}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
                    style={{
                      borderColor: todo.completed ? '#8b5cf6' : '#d1d5db',
                      backgroundColor: todo.completed ? '#8b5cf6' : 'transparent',
                    }}
                  >
                    {todo.completed && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-3 w-3 text-white"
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
                </form>

                {/* Text */}
                <span
                  className={`flex-1 text-sm ${
                    todo.completed
                      ? 'text-zinc-400 line-through dark:text-zinc-600'
                      : 'text-zinc-800 dark:text-zinc-100'
                  }`}
                >
                  {todo.text}
                </span>

                {/* Delete */}
                <form action={deleteTodoAction}>
                  <input type="hidden" name="id" value={todo.id} />
                  <button
                    type="submit"
                    aria-label="삭제"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-300 transition hover:bg-red-50 hover:text-red-500 dark:text-zinc-600 dark:hover:bg-red-950 dark:hover:text-red-400"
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
                </form>
              </li>
            ))}
          </ul>
        )}

        {/* Clear completed */}
        {doneCount > 0 && (
          <div className="mt-4 flex justify-end">
            <form
              action={async () => {
                'use server'
                const { getTodos: getAll, deleteTodo: del } = await import('@/lib/todos')
                const { revalidatePath } = await import('next/cache')
                getAll()
                  .filter((t) => t.completed)
                  .forEach((t) => del(t.id))
                revalidatePath('/')
              }}
            >
              <button
                type="submit"
                className="text-xs text-zinc-400 underline-offset-2 transition hover:text-red-500 hover:underline dark:text-zinc-600 dark:hover:text-red-400"
              >
                완료된 항목 모두 삭제
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
