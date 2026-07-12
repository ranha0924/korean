import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nextStreak, betterGrade, type RuleStat, type Grade } from './helpers'
import type { RuleId } from '../data/types'

export interface CaseResult { badges: number; cleared: boolean; grade?: Grade; at: string }

interface ProgressState {
  solved: Record<string, CaseResult>          // caseId → 결과 (cleared=전이 성공)
  rules: Partial<Record<RuleId, RuleStat>>     // 규칙별 전이 통계 (약점 분석)
  streak: { lastDay: string; count: number } | null
  playerName: string                           // 탐정(플레이어) 이름 — 첫 실행에 입력
  setPlayerName(name: string): void
  bossCleared: boolean                         // 흑막(소리 도둑) 검거 여부
  clearBoss(): void
  recordCase(
    id: string,
    ruleId: RuleId,
    badges: number,
    cleared: boolean,
    grade: Grade,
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
      playerName: '',
      setPlayerName: (name) => set({ playerName: name.trim().slice(0, 12) }),
      bossCleared: false,
      clearBoss: () => set({ bossCleared: true }),
      recordCase: (id, ruleId, badges, cleared, grade, transfer, today) =>
        set((s) => {
          const prev = s.rules[ruleId] ?? { attempts: 0, correct: 0 }
          const prevResult = s.solved[id]
          return {
            solved: {
              ...s.solved,
              [id]: {
                badges: Math.max(badges, prevResult?.badges ?? 0),
                cleared: cleared || (prevResult?.cleared ?? false),
                grade: betterGrade(prevResult?.grade, grade),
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
