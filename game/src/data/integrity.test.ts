import { describe, it, expect } from 'vitest'
import { ALL_CASES } from './cases'
import { RULES } from './rules'
import { decompose, applyEdit } from '../lib/hangul'
import type { CaseData, PredictSpec } from './types'

/** 규칙별 허용 집합 — 데이터가 규칙을 벗어나지 않았는지 검증 */
const RULE_SETS: Record<string, { target: string[]; trigger: string[]; answer: string[] }> = {
  nasalization: { target: ['ㄱ', 'ㄷ', 'ㅂ'], trigger: ['ㄴ', 'ㅁ'], answer: ['ㅇ', 'ㄴ', 'ㅁ'] },
  liquidization: { target: ['ㄴ', 'ㄹ'], trigger: ['ㄴ', 'ㄹ'], answer: ['ㄹ'] },
  tensification: { target: ['ㄱ', 'ㄷ', 'ㅂ'], trigger: ['ㄱ', 'ㄷ', 'ㅂ', 'ㅅ', 'ㅈ'], answer: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'] },
  palatalization: { target: ['ㄷ', 'ㅌ'], trigger: ['ㅣ'], answer: ['ㅈ', 'ㅊ'] },
  aspiration: { target: ['ㅎ', 'ㄱ', 'ㄷ', 'ㅂ'], trigger: ['ㄱ', 'ㄷ', 'ㅈ', 'ㅎ'], answer: ['ㅋ', 'ㅌ', 'ㅍ', 'ㅊ'] },
  linking: {
    target: ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ'],
    trigger: ['ㅏ', 'ㅐ', 'ㅓ', 'ㅔ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㅕ', 'ㅛ', 'ㅠ'],
    answer: ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ'],
  },
  rnasal: { target: ['ㅁ', 'ㅇ'], trigger: ['ㄹ'], answer: ['ㄴ'] },
}

function surface(p: PredictSpec): string {
  return applyEdit(p.syllables, p.editSyllable, p.role ?? 'jong', p.answerJamo, p.drop)
}

const list = ALL_CASES
const mains = new Set(list.map((c) => c.word))

describe('전 지역 사건 데이터 무결성', () => {
  it('id 중복 없음', () => {
    expect(new Set(list.map((c) => c.id)).size).toBe(list.length)
  })

  it.each(list.map((c) => [c.id, c] as const))('%s: 규칙 메타가 레지스트리와 일치', (_id, c: CaseData) => {
    const rule = RULES[c.ruleId]
    expect(rule).toBeTruthy()
    expect(c.ruleName).toBe(rule.name)
    expect(c.clause).toBe(rule.clause)
    expect(c.formula).toBe(rule.formula)
  })

  it.each(list.map((c) => [c.id, c] as const))('%s: 단서(받침·뒤소리)가 단어와 일치하고 규칙 범위 안', (_id, c: CaseData) => {
    const sets = RULE_SETS[c.ruleId]
    const target = decompose(c.word[c.evidence.targetSyllable]).jong
    const triggerRole = c.evidence.triggerRole ?? 'cho'
    const trigger = decompose(c.word[c.evidence.triggerSyllable])[triggerRole]
    expect(target).toBe(c.evidence.targetJamo)
    expect(trigger).toBe(c.evidence.triggerJamo)
    expect(sets.target).toContain(target)
    expect(sets.trigger).toContain(trigger)
    expect(sets.answer).toContain(c.predict.answerJamo)
  })

  it.each(list.map((c) => [c.id, c] as const))('%s: 예측·도출·전이 표면형이 정답과 일치', (_id, c: CaseData) => {
    // 플레이어가 조립하는 소리(predict)와 규칙 결론(deduce)은 같은 자모
    expect(c.predict.answerJamo).toBe(c.deduce.answerJamo)
    expect(c.predict.syllables.join('')).toBe(c.word)
    expect(surface(c.predict)).toBe(c.answer)
    // change 문자열은 "… → 정답자모" 형태
    expect(c.change.endsWith(c.predict.answerJamo)).toBe(true)

    expect(c.transferWords).toHaveLength(2)
    for (const t of c.transferWords) {
      expect(t.predict.syllables.join('')).toBe(t.word)
      expect(surface(t.predict)).toBe(t.answer)
    }
  })

  it.each(list.map((c) => [c.id, c] as const))('%s: 4지선다 구성(중복 없이 word·answer 포함)', (_id, c: CaseData) => {
    expect(c.choices).toHaveLength(4)
    expect(new Set(c.choices).size).toBe(4)
    expect(c.choices).toContain(c.word)
    expect(c.choices).toContain(c.answer)
  })

  it('전이 단어는 어떤 지역의 본 사건 단어와도 겹치지 않음', () => {
    for (const c of list) for (const t of c.transferWords) expect(mains.has(t.word)).toBe(false)
  })

  it('디스플레이는 대괄호 표기', () => {
    for (const c of list) expect(c.display).toBe(`[${c.answer}]`)
  })
})
