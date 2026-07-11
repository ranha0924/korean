import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DialogueBox } from './DialogueBox'
import type { SceneLine } from '../data/types'

const lines: SceneLine[] = [
  { speaker: '소리', line: '첫 줄 대사입니다', sprite: 'idle' },
  { speaker: '소리', line: '둘째 줄 대사입니다', sprite: 'thinking' },
]

describe('DialogueBox', () => {
  // 페이크 타이머: 타자기 interval이 어설션 사이에 제멋대로 진행되지 않도록 시간을 고정한다.
  // shouldAdvanceTime: userEvent 내부 setTimeout 대기와 함께 쓸 때 교착(hang)을 피하기 위해 필요.
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => vi.useRealTimers())

  it('마운트 시 onSpriteChange가 0번째 줄의 스프라이트로 호출된다', () => {
    const onSpriteChange = vi.fn()
    render(<DialogueBox lines={lines} onAllDone={vi.fn()} onSpriteChange={onSpriteChange} />)
    expect(onSpriteChange).toHaveBeenCalledTimes(1)
    expect(onSpriteChange).toHaveBeenCalledWith('idle')
  })

  it('타이핑 중 클릭 → 현재 줄만 완성(진행 안 함); 완성 후 클릭 → 다음 줄로 진행하며 스프라이트 갱신', async () => {
    const user = userEvent.setup()
    const onSpriteChange = vi.fn()
    const onAllDone = vi.fn()
    render(<DialogueBox lines={lines} onAllDone={onAllDone} onSpriteChange={onSpriteChange} />)
    const btn = screen.getByRole('button', { name: '대사 진행' })

    await user.click(btn) // 아직 타이핑 중(count=0) → skip()만 호출, 줄 전환 없음
    expect(screen.getByText(lines[0].line)).toBeInTheDocument()
    expect(onAllDone).not.toHaveBeenCalled()
    expect(onSpriteChange).toHaveBeenLastCalledWith('idle')

    await user.click(btn) // 완성된 상태 → 다음 줄로 진행
    expect(onSpriteChange).toHaveBeenLastCalledWith('thinking')
    expect(onAllDone).not.toHaveBeenCalled()
  })

  it('마지막 줄까지 클릭해서 진행하면 onAllDone이 정확히 1회 호출된다', async () => {
    const user = userEvent.setup()
    const onAllDone = vi.fn()
    render(<DialogueBox lines={lines} onAllDone={onAllDone} onSpriteChange={vi.fn()} />)
    const btn = screen.getByRole('button', { name: '대사 진행' })

    await user.click(btn) // 줄1 완성
    await user.click(btn) // 줄2로 진행
    await user.click(btn) // 줄2 완성
    expect(onAllDone).not.toHaveBeenCalled()

    await user.click(btn) // 마지막 줄 완료 → 종료
    expect(onAllDone).toHaveBeenCalledTimes(1)
  })
})
