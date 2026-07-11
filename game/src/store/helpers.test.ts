import { describe, it, expect } from 'vitest'
import { masteryPercent, nextStreak, earnedBadges } from './helpers'

describe('masteryPercent', () => {
  it('시도 없으면 0', () => expect(masteryPercent({ transferAttempts: 0, transferCorrect: 0 })).toBe(0))
  it('3/4 → 75', () => expect(masteryPercent({ transferAttempts: 4, transferCorrect: 3 })).toBe(75))
})

describe('nextStreak', () => {
  it('첫 수사 → 1', () => expect(nextStreak(null, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 1 }))
  it('같은 날 → 유지', () =>
    expect(nextStreak({ lastDay: '2026-07-11', count: 3 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 3 }))
  it('어제 → +1', () =>
    expect(nextStreak({ lastDay: '2026-07-10', count: 3 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 4 }))
  it('끊김 → 1로 리셋', () =>
    expect(nextStreak({ lastDay: '2026-07-01', count: 9 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 1 }))
})

describe('earnedBadges', () => {
  it('힌트 없이 전부 첫 시도 → 3배지', () =>
    expect(earnedBadges({ usedChoices: false, deduceFirstTry: true, transferFirstTry: true }))
      .toEqual({ predict: true, deduce: true, transfer: true }))
  it('용의자 좁히기 사용 → 예측 배지 상실', () =>
    expect(earnedBadges({ usedChoices: true, deduceFirstTry: true, transferFirstTry: true }).predict).toBe(false))
})
