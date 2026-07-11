import nasalization from './nasalization.json'
import liquidization from './liquidization.json'
import tensification from './tensification.json'
import palatalization from './palatalization.json'
import type { CaseData, RuleId } from './types'

/** 전 지역 사건 목록 (지도·보관소에서 사용) */
export const ALL_CASES: CaseData[] = [
  ...(nasalization as CaseData[]),
  ...(liquidization as CaseData[]),
  ...(tensification as CaseData[]),
  ...(palatalization as CaseData[]),
]

export function casesByRule(ruleId: RuleId): CaseData[] {
  return ALL_CASES.filter((c) => c.ruleId === ruleId)
}

export function caseById(id: string): CaseData | undefined {
  return ALL_CASES.find((c) => c.id === id)
}
