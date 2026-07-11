import { describe, it, expect } from 'vitest'
import { useProgress } from './progress'

describe('progress store recordCase', () => {
  it('재수사 시 배지는 최댓값을 보존한다', () => {
    useProgress.getState().recordCase('x', 3, { attempts: 1, correct: 1 }, '2026-07-11')
    useProgress.getState().recordCase('x', 1, { attempts: 1, correct: 0 }, '2026-07-12')
    expect(useProgress.getState().solved['x'].badges).toBe(3)
    expect(useProgress.getState().rule.transferAttempts).toBe(2)
  })
})
