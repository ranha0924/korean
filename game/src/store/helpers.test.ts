import { describe, it, expect } from 'vitest'
import { masteryPercent, nextStreak, earnedBadges, rankFor, totalXp, gradeFor, betterGrade } from './helpers'

describe('masteryPercent', () => {
  it('시도 없으면 0', () => expect(masteryPercent({ attempts: 0, correct: 0 })).toBe(0))
  it('3/4 → 75', () => expect(masteryPercent({ attempts: 4, correct: 3 })).toBe(75))
})

describe('rankFor', () => {
  it('0 → 견습 탐정, 다음 계급 존재', () => {
    const r = rankFor(0)
    expect(r.title).toBe('견습 탐정')
    expect(r.next?.title).toBe('수습 탐정')
  })
  it('경계값 16 → 정식 탐정', () => expect(rankFor(16).title).toBe('정식 탐정'))
  it('최고 계급은 next 없음', () => {
    const r = rankFor(60)
    expect(r.title).toBe('발음 명탐정')
    expect(r.next).toBeNull()
  })
})

describe('totalXp', () => {
  it('배지 합계', () => expect(totalXp({ a: { badges: 3 }, b: { badges: 2 }, c: { badges: 0 } })).toBe(5))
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

describe('gradeFor', () => {
  const perfect = { predict: true, deduce: true, transfer: true }
  it('완벽(3배지·무오답) → S', () =>
    expect(gradeFor({ ...perfect, wrong: 0, cleared: true })).toBe('S'))
  it('전이 실패 → C(미제)', () =>
    expect(gradeFor({ ...perfect, wrong: 0, cleared: false })).toBe('C'))
  it('3배지지만 오답 1 → A', () =>
    expect(gradeFor({ ...perfect, wrong: 1, cleared: true })).toBe('A'))
  it('배지 2·오답 1 → A', () =>
    expect(gradeFor({ predict: true, deduce: false, transfer: true, wrong: 1, cleared: true })).toBe('A'))
  it('배지 1·오답 다수 → B', () =>
    expect(gradeFor({ predict: false, deduce: false, transfer: true, wrong: 3, cleared: true })).toBe('B'))
})

describe('betterGrade', () => {
  it('기록 없으면 새 평점', () => expect(betterGrade(undefined, 'B')).toBe('B'))
  it('더 높은 쪽 유지 (A vs S → S)', () => expect(betterGrade('A', 'S')).toBe('S'))
  it('낮은 새 평점은 무시 (S vs B → S)', () => expect(betterGrade('S', 'B')).toBe('S'))
})
