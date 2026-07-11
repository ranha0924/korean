import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nextStreak } from './helpers'

interface ProgressState {
  solved: Record<string, { badges: number; at: string }>
  rule: { transferAttempts: number; transferCorrect: number }
  streak: { lastDay: string; count: number } | null
  recordCase(id: string, badges: number, transfer: { attempts: number; correct: number }, today: string): void
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      solved: {},
      rule: { transferAttempts: 0, transferCorrect: 0 },
      streak: null,
      recordCase: (id, badges, transfer, today) =>
        set((s) => ({
          solved: { ...s.solved, [id]: { badges: Math.max(badges, s.solved[id]?.badges ?? 0), at: today } },
          rule: {
            transferAttempts: s.rule.transferAttempts + transfer.attempts,
            transferCorrect: s.rule.transferCorrect + transfer.correct,
          },
          streak: nextStreak(s.streak, today),
        })),
    }),
    { name: 'pd-progress-v1' },
  ),
)
