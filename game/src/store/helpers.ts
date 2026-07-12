export interface RuleStat { attempts: number; correct: number }

export function masteryPercent(s: RuleStat): number {
  if (s.attempts === 0) return 0
  return Math.round((s.correct / s.attempts) * 100)
}

export function nextStreak(
  prev: { lastDay: string; count: number } | null,
  today: string,
): { lastDay: string; count: number } {
  if (!prev) return { lastDay: today, count: 1 }
  if (prev.lastDay === today) return prev
  const y = new Date(today + 'T00:00:00Z')
  y.setUTCDate(y.getUTCDate() - 1)
  const yesterday = y.toISOString().slice(0, 10)
  return { lastDay: today, count: prev.lastDay === yesterday ? prev.count + 1 : 1 }
}

export function earnedBadges(f: { usedChoices: boolean; deduceFirstTry: boolean; transferFirstTry: boolean }) {
  return { predict: !f.usedChoices, deduce: f.deduceFirstTry, transfer: f.transferFirstTry }
}

/** 사건 평점 */
export type Grade = 'S' | 'A' | 'B' | 'C'
const GRADE_RANK: Record<Grade, number> = { C: 0, B: 1, A: 2, S: 3 }

/**
 * 사건 평점 산정 — 정확도·배지 기반.
 * 전이 실패(미제)=C. 완벽(무힌트·무오답·3배지)=S. 거의 완벽=A. 그 외 해결=B.
 */
export function gradeFor(f: {
  predict: boolean
  deduce: boolean
  transfer: boolean
  wrong: number
  cleared: boolean
}): Grade {
  if (!f.cleared) return 'C'
  const stars = Number(f.predict) + Number(f.deduce) + Number(f.transfer)
  if (stars === 3 && f.wrong === 0) return 'S'
  if (stars >= 2 && f.wrong <= 1) return 'A'
  return 'B'
}

/** 최고 평점 유지용 — 더 높은 쪽을 돌려준다 */
export function betterGrade(a: Grade | undefined, b: Grade): Grade {
  if (!a) return b
  return GRADE_RANK[a] >= GRADE_RANK[b] ? a : b
}

/** 평점별 표시 메타(색 클래스·라벨) */
export const GRADE_META: Record<Grade, { label: string; ring: string; text: string }> = {
  S: { label: '특급 해결', ring: 'border-gold-deep', text: 'text-gold-deep' },
  A: { label: '우수 해결', ring: 'border-solved-deep', text: 'text-solved-deep' },
  B: { label: '해결', ring: 'border-edge', text: 'text-ink-soft' },
  C: { label: '미제', ring: 'border-stamp', text: 'text-stamp-deep' },
}

/** 탐정 계급 사다리 — 별(배지) 합계로 승급 */
export const RANKS = [
  { title: '견습 탐정', min: 0 },
  { title: '수습 탐정', min: 6 },
  { title: '정식 탐정', min: 16 },
  { title: '특별 수사관', min: 32 },
  { title: '발음 명탐정', min: 52 },
] as const

export interface Rank { title: string; min: number; next: { title: string; min: number } | null }

export function rankFor(xp: number): Rank {
  let cur: { title: string; min: number } = RANKS[0]
  for (const r of RANKS) if (xp >= r.min) cur = r
  const next = RANKS.find((r) => r.min > xp) ?? null
  return { title: cur.title, min: cur.min, next: next ? { title: next.title, min: next.min } : null }
}

/** solved 맵의 배지 합계 = 경험치 */
export function totalXp(solved: Record<string, { badges: number }>): number {
  return Object.values(solved).reduce((sum, r) => sum + r.badges, 0)
}
