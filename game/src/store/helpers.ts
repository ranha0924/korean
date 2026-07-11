export function masteryPercent(s: { transferAttempts: number; transferCorrect: number }): number {
  if (s.transferAttempts === 0) return 0
  return Math.round((s.transferCorrect / s.transferAttempts) * 100)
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
