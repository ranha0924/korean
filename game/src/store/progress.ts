import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nextStreak, type RuleStat } from './helpers'
import type { RuleId } from '../data/types'

export interface CaseResult { badges: number; cleared: boolean; at: string }

interface ProgressState {
  solved: Record<string, CaseResult>          // caseId → 결과 (cleared=전이 성공)
  rules: Partial<Record<RuleId, RuleStat>>     // 규칙별 전이 통계 (약점 분석)
  streak: { lastDay: string; count: number } | null
  recordCase(
    id: string,
    ruleId: RuleId,
    badges: number,
    cleared: boolean,
    transfer: { attempts: number; correct: number },
    today: string,
  ): void
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      solved: {},
      rules: {},
      streak: null,
      recordCase: (id, ruleId, badges, cleared, transfer, today) =>
        set((s) => {
          const prev = s.rules[ruleId] ?? { attempts: 0, correct: 0 }
          const prevResult = s.solved[id]
          return {
            solved: {
              ...s.solved,
              [id]: {
                badges: Math.max(badges, prevResult?.badges ?? 0),
                cleared: cleared || (prevResult?.cleared ?? false),
                at: today,
              },
            },
            rules: {
              ...s.rules,
              [ruleId]: { attempts: prev.attempts + transfer.attempts, correct: prev.correct + transfer.correct },
            },
            streak: nextStreak(s.streak, today),
          }
        }),
    }),
    { name: 'pd-progress-v2' },
  ),
)

/** 컴포넌트 밖에서 규칙 통계를 읽기 위한 헬퍼 */
export function ruleStat(rules: Partial<Record<RuleId, RuleStat>>, ruleId: RuleId): RuleStat {
  return rules[ruleId] ?? { attempts: 0, correct: 0 }
}
