import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Home from '@/app/page'
import type { Todo } from '@/lib/todos'

let uuidCounter = 0

beforeEach(() => {
  uuidCounter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(
    () =>
      `00000000-0000-0000-0000-${String(++uuidCounter).padStart(12, '0')}` as ReturnType<
        typeof crypto.randomUUID
      >,
  )
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

async function addTodo(text: string) {
  await userEvent.type(screen.getByPlaceholderText('할 일을 입력하세요...'), text)
  await userEvent.click(screen.getByRole('button', { name: '추가' }))
}

describe('Home - 초기 상태', () => {
  it('빈 할 일 목록 안내 메시지를 표시한다', () => {
    render(<Home />)
    expect(screen.getByText('할 일이 없습니다')).toBeInTheDocument()
    expect(screen.getByText('위에서 새로운 할 일을 추가해보세요!')).toBeInTheDocument()
  })

  it('할 일이 없을 때 남은 일 카운트 배지를 표시하지 않는다', () => {
    render(<Home />)
    expect(screen.queryByText(/남은 일/)).not.toBeInTheDocument()
  })

  it('localStorage에 저장된 할 일을 불러와 렌더링한다', () => {
    const todos: Todo[] = [
      { id: 'init-1', text: '기존 할 일 A', completed: false, createdAt: Date.now() },
      { id: 'init-2', text: '기존 할 일 B', completed: true, createdAt: Date.now() },
    ]
    localStorage.setItem('todos', JSON.stringify(todos))
    render(<Home />)
    expect(screen.getByText('기존 할 일 A')).toBeInTheDocument()
    expect(screen.getByText('기존 할 일 B')).toBeInTheDocument()
  })
})

describe('Home - 할 일 추가', () => {
  it('할 일을 추가하면 목록에 표시된다', async () => {
    render(<Home />)
    await addTodo('장보기')
    expect(screen.getByText('장보기')).toBeInTheDocument()
  })

  it('할 일 추가 후 빈 목록 안내 메시지가 사라진다', async () => {
    render(<Home />)
    await addTodo('청소하기')
    expect(screen.queryByText('할 일이 없습니다')).not.toBeInTheDocument()
  })

  it('할 일 추가 시 남은 일 카운트가 증가한다', async () => {
    render(<Home />)
    await addTodo('항목 1')
    expect(screen.getByText('남은 일 1개')).toBeInTheDocument()
    await addTodo('항목 2')
    expect(screen.getByText('남은 일 2개')).toBeInTheDocument()
  })

  it('할 일 추가 시 localStorage에 저장된다', async () => {
    render(<Home />)
    await addTodo('운동하기')
    const stored: Todo[] = JSON.parse(localStorage.getItem('todos') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0].text).toBe('운동하기')
    expect(stored[0].completed).toBe(false)
  })

  it('여러 할 일 추가 시 최신 항목이 맨 위에 표시된다', async () => {
    render(<Home />)
    await addTodo('첫 번째')
    await addTodo('두 번째')
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('두 번째')
    expect(items[1]).toHaveTextContent('첫 번째')
  })
})

describe('Home - 할 일 완료 토글', () => {
  it('완료 처리 버튼 클릭 시 텍스트에 취소선이 적용된다', async () => {
    render(<Home />)
    await addTodo('독서')
    await userEvent.click(screen.getByRole('button', { name: '완료 처리' }))
    expect(screen.getByText('독서')).toHaveClass('line-through')
  })

  it('완료 처리 후 버튼의 aria-label이 "완료 취소"로 변경된다', async () => {
    render(<Home />)
    await addTodo('산책')
    await userEvent.click(screen.getByRole('button', { name: '완료 처리' }))
    expect(screen.getByRole('button', { name: '완료 취소' })).toBeInTheDocument()
  })

  it('완료 취소 버튼 클릭 시 취소선이 제거된다', async () => {
    render(<Home />)
    await addTodo('공부')
    await userEvent.click(screen.getByRole('button', { name: '완료 처리' }))
    await userEvent.click(screen.getByRole('button', { name: '완료 취소' }))
    expect(screen.getByText('공부')).not.toHaveClass('line-through')
  })

  it('완료 항목이 생기면 완료 카운트 배지가 표시된다', async () => {
    render(<Home />)
    await addTodo('항목 A')
    await addTodo('항목 B')
    await userEvent.click(screen.getAllByRole('button', { name: '완료 처리' })[0])
    expect(screen.getByText('완료 1개')).toBeInTheDocument()
    expect(screen.getByText('남은 일 1개')).toBeInTheDocument()
  })

  it('토글 상태가 localStorage에 반영된다', async () => {
    render(<Home />)
    await addTodo('일기 쓰기')
    await userEvent.click(screen.getByRole('button', { name: '완료 처리' }))
    const stored: Todo[] = JSON.parse(localStorage.getItem('todos') ?? '[]')
    expect(stored[0].completed).toBe(true)
  })
})

describe('Home - 할 일 삭제', () => {
  it('삭제 버튼 클릭 시 해당 항목이 목록에서 제거된다', async () => {
    render(<Home />)
    await addTodo('제거할 항목')
    await userEvent.click(screen.getByRole('button', { name: '삭제' }))
    expect(screen.queryByText('제거할 항목')).not.toBeInTheDocument()
  })

  it('여러 항목 중 특정 항목만 삭제된다', async () => {
    render(<Home />)
    await addTodo('남길 항목')
    await addTodo('삭제할 항목')
    // 최신 추가 순서: [삭제할 항목, 남길 항목]
    const deleteButtons = screen.getAllByRole('button', { name: '삭제' })
    await userEvent.click(deleteButtons[0]) // 삭제할 항목 제거
    expect(screen.queryByText('삭제할 항목')).not.toBeInTheDocument()
    expect(screen.getByText('남길 항목')).toBeInTheDocument()
  })

  it('마지막 항목 삭제 후 빈 목록 안내 메시지가 표시된다', async () => {
    render(<Home />)
    await addTodo('유일한 항목')
    await userEvent.click(screen.getByRole('button', { name: '삭제' }))
    expect(screen.getByText('할 일이 없습니다')).toBeInTheDocument()
  })

  it('삭제 후 localStorage가 업데이트된다', async () => {
    render(<Home />)
    await addTodo('항목 X')
    await userEvent.click(screen.getByRole('button', { name: '삭제' }))
    const stored: Todo[] = JSON.parse(localStorage.getItem('todos') ?? '[]')
    expect(stored).toHaveLength(0)
  })
})

describe('Home - 완료된 항목 모두 삭제', () => {
  it('완료 항목이 없을 때 "완료된 항목 모두 삭제" 버튼이 표시되지 않는다', async () => {
    render(<Home />)
    await addTodo('미완료 항목')
    expect(screen.queryByText('완료된 항목 모두 삭제')).not.toBeInTheDocument()
  })

  it('완료 항목이 생기면 "완료된 항목 모두 삭제" 버튼이 표시된다', async () => {
    render(<Home />)
    await addTodo('항목')
    await userEvent.click(screen.getByRole('button', { name: '완료 처리' }))
    expect(screen.getByText('완료된 항목 모두 삭제')).toBeInTheDocument()
  })

  it('완료된 항목만 삭제되고 미완료 항목은 유지된다', async () => {
    render(<Home />)
    await addTodo('미완료')
    await addTodo('완료됨')
    // 최신 추가 순서: [완료됨(index 0), 미완료(index 1)]
    await userEvent.click(screen.getAllByRole('button', { name: '완료 처리' })[0])
    await userEvent.click(screen.getByText('완료된 항목 모두 삭제'))
    expect(screen.queryByText('완료됨')).not.toBeInTheDocument()
    expect(screen.getByText('미완료')).toBeInTheDocument()
  })

  it('모두 삭제 후 localStorage가 미완료 항목만 포함한다', async () => {
    render(<Home />)
    await addTodo('남은 항목')
    await addTodo('삭제될 항목')
    await userEvent.click(screen.getAllByRole('button', { name: '완료 처리' })[0])
    await userEvent.click(screen.getByText('완료된 항목 모두 삭제'))
    const stored: Todo[] = JSON.parse(localStorage.getItem('todos') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0].text).toBe('남은 항목')
  })
})
