import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CasePlay } from './CasePlay'
import { useProgress } from '../store/progress'
import nasalizationJson from '../data/nasalization.json'
import type { CaseData } from '../data/types'

const firstCase = (nasalizationJson as CaseData[])[0] // 국물 (nas-001)

/** 페이크 타이머를 크게 진행시켜 현재 대사 줄의 타자기 효과를 즉시 완료시킨다. */
function finishTyping() {
  act(() => { vi.advanceTimersByTime(5000) })
}

/** intro(3줄: 팀장 독백 + 소리 2줄) 대사를 끝까지 진행시켜 inspect 국면(증거 칩 등장)까지 이동한다. */
async function advanceIntro(user: ReturnType<typeof userEvent.setup>) {
  finishTyping()
  await user.click(screen.getByRole('button', { name: '대사 진행' })) // 줄1 완성 → 줄2로
  finishTyping()
  await user.click(screen.getByRole('button', { name: '대사 진행' })) // 줄2 완성 → 줄3으로
  finishTyping()
  await user.click(screen.getByRole('button', { name: '대사 진행' })) // 줄3 완성 → DIALOGUE_DONE
}

// audio.ts는 try/catch로 new AudioContext()를 감싸므로 jsdom(미구현)에서도 조용히 무시된다 — 별도 모킹 불필요.

describe('CasePlay (스모크)', () => {
  beforeEach(() => {
    // shouldAdvanceTime: userEvent 내부 대기(act 플러시 등)가 페이크 타이머와 함께일 때 교착되는 것을 방지.
    vi.useFakeTimers({ shouldAdvanceTime: true })
    useProgress.setState({ solved: {}, rules: {}, streak: null })
  })
  afterEach(() => vi.useRealTimers())

  it('대사 진행 버튼은 마운트 직후·inspect 진입 후 각각 정확히 1개만 존재한다', async () => {
    const user = userEvent.setup()
    render(<CasePlay c={firstCase} onExit={vi.fn()} />)

    // 마운트 직후(intro 국면)
    expect(screen.queryAllByRole('button', { name: '대사 진행' })).toHaveLength(1)

    await advanceIntro(user) // → inspect 국면(증거 칩 등장)

    // inspect 진입 후 — 이전 intro 대사창과 새 inspectHint 대사창이 동시에 남아있지 않아야 함
    expect(screen.queryAllByRole('button', { name: '대사 진행' })).toHaveLength(1)
  })

  it('행복 경로로 verdict까지 진행하면 진행도가 정확히 1회 기록된다', async () => {
    const user = userEvent.setup()
    render(<CasePlay c={firstCase} onExit={vi.fn()} />)

    await advanceIntro(user) // → inspect (증거 칩 등장)

    // 단서 칩: 국(받침 ㄱ)=target, 물(첫소리 ㅁ)=trigger → 둘 다 찾으면 predict로
    await user.click(screen.getByRole('button', { name: /받침 ㄱ/ }))
    await user.click(screen.getByRole('button', { name: /첫소리 ㅁ/ }))

    await user.click(screen.getByRole('button', { name: '자모 ㅇ' })) // predict 정답 → deduce
    await user.click(screen.getByRole('button', { name: '자모 ㅇ' })) // deduce 정답 → transfer
    await user.click(screen.getByRole('button', { name: '자모 ㅇ' })) // transfer 정답(먹물→멍물) → verdict

    expect(useProgress.getState().solved['nas-001']).toBeDefined()
    expect(useProgress.getState().rules.nasalization?.attempts).toBe(1) // recordCase가 정확히 1회만 호출됐음을 보증
  })
})
