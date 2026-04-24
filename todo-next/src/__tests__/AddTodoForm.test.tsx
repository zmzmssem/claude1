import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddTodoForm from '@/app/components/AddTodoForm'

describe('AddTodoForm', () => {
  it('input과 추가 버튼을 렌더링한다', () => {
    render(<AddTodoForm onAdd={() => {}} />)
    expect(screen.getByPlaceholderText('할 일을 입력하세요...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '추가' })).toBeInTheDocument()
  })

  it('입력이 비어있을 때 추가 버튼이 비활성화된다', () => {
    render(<AddTodoForm onAdd={() => {}} />)
    expect(screen.getByRole('button', { name: '추가' })).toBeDisabled()
  })

  it('텍스트를 입력하면 추가 버튼이 활성화된다', async () => {
    render(<AddTodoForm onAdd={() => {}} />)
    await userEvent.type(screen.getByPlaceholderText('할 일을 입력하세요...'), '새 할 일')
    expect(screen.getByRole('button', { name: '추가' })).toBeEnabled()
  })

  it('공백만 입력하면 추가 버튼이 비활성화 상태를 유지한다', async () => {
    render(<AddTodoForm onAdd={() => {}} />)
    await userEvent.type(screen.getByPlaceholderText('할 일을 입력하세요...'), '   ')
    expect(screen.getByRole('button', { name: '추가' })).toBeDisabled()
  })

  it('폼 제출 시 onAdd가 앞뒤 공백이 제거된 텍스트로 호출된다', async () => {
    const onAdd = vi.fn()
    render(<AddTodoForm onAdd={onAdd} />)
    await userEvent.type(screen.getByPlaceholderText('할 일을 입력하세요...'), '  장보기  ')
    // 공백이 포함되어 있어도 trim된 값이 비어있지 않으면 버튼이 활성화됨
    // 실제로 trim 이후 값이 있으므로 submit 가능
    await userEvent.click(screen.getByRole('button', { name: '추가' }))
    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith('장보기')
  })

  it('제출 후 입력창이 초기화된다', async () => {
    render(<AddTodoForm onAdd={() => {}} />)
    const input = screen.getByPlaceholderText('할 일을 입력하세요...')
    await userEvent.type(input, '운동하기')
    await userEvent.click(screen.getByRole('button', { name: '추가' }))
    expect(input).toHaveValue('')
  })

  it('Enter 키로도 폼을 제출할 수 있다', async () => {
    const onAdd = vi.fn()
    render(<AddTodoForm onAdd={onAdd} />)
    await userEvent.type(screen.getByPlaceholderText('할 일을 입력하세요...'), '독서{Enter}')
    expect(onAdd).toHaveBeenCalledWith('독서')
  })

  it('onAdd가 호출되지 않아야 할 때 호출되지 않는다 (빈 입력)', async () => {
    const onAdd = vi.fn()
    render(<AddTodoForm onAdd={onAdd} />)
    // 버튼이 disabled이므로 클릭해도 제출되지 않음
    await userEvent.click(screen.getByRole('button', { name: '추가' }))
    expect(onAdd).not.toHaveBeenCalled()
  })
})
