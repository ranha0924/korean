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
