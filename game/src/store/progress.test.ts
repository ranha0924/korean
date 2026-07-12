import { describe, it, expect, beforeEach } from 'vitest'
import { useProgress } from './progress'

describe('progress store recordCase', () => {
  beforeEach(() => useProgress.setState({ solved: {}, rules: {}, streak: null }))

  it('재수사 시 배지·평점은 최댓값·해결 상태를 보존하고 규칙 통계를 누적한다', () => {
    useProgress.getState().recordCase('x', 'nasalization', 3, true, 'S', { attempts: 1, correct: 1 }, '2026-07-11')
    useProgress.getState().recordCase('x', 'nasalization', 1, false, 'C', { attempts: 1, correct: 0 }, '2026-07-12')
    const st = useProgress.getState()
    expect(st.solved['x'].badges).toBe(3)
    expect(st.solved['x'].cleared).toBe(true) // 한 번 해결하면 유지
    expect(st.solved['x'].grade).toBe('S')     // 최고 평점 유지
    expect(st.rules.nasalization!.attempts).toBe(2)
    expect(st.rules.nasalization!.correct).toBe(1)
  })

  it('규칙별로 통계가 분리된다', () => {
    useProgress.getState().recordCase('a', 'tensification', 2, true, 'A', { attempts: 1, correct: 1 }, '2026-07-11')
    const st = useProgress.getState()
    expect(st.rules.tensification!.attempts).toBe(1)
    expect(st.rules.nasalization).toBeUndefined()
  })
})
