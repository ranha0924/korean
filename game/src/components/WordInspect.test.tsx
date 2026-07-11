import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WordInspect } from './WordInspect'

const evidence = { targetSyllable: 0, targetJamo: 'ㄱ', triggerSyllable: 1, triggerJamo: 'ㅁ' }

describe('WordInspect', () => {
  it('음절과 자모 칩을 렌더링한다', () => {
    render(<WordInspect word="국물" found={{ target: false, trigger: false }} evidence={evidence} onTap={() => {}} />)
    expect(screen.getByText('국')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '국 받침 ㄱ' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '물 첫소리 ㅁ' })).toBeInTheDocument()
  })
  it('받침 칩 탭 → onTap(0, jong, ㄱ)', async () => {
    const onTap = vi.fn()
    render(<WordInspect word="국물" found={{ target: false, trigger: false }} evidence={evidence} onTap={onTap} />)
    await userEvent.click(screen.getByRole('button', { name: '국 받침 ㄱ' }))
    expect(onTap).toHaveBeenCalledWith(0, 'jong', 'ㄱ')
  })
  it('찾은 단서는 data-found 표시', () => {
    render(<WordInspect word="국물" found={{ target: true, trigger: false }} evidence={evidence} onTap={() => {}} />)
    expect(screen.getByRole('button', { name: '국 받침 ㄱ' })).toHaveAttribute('data-found', 'true')
  })
})
