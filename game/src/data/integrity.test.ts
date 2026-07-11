import { describe, it, expect } from 'vitest'
import cases from './nasalization.json'
import { decompose, replaceJong } from '../lib/hangul'
import type { CaseData } from './types'

const TARGETS = ['ㄱ', 'ㄷ', 'ㅂ']      // 원형 받침 허용 집합 (순수 비음화)
const TRIGGERS = ['ㄴ', 'ㅁ']
const SURFACES = ['ㅇ', 'ㄴ', 'ㅁ']
const MAP: Record<string, string> = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' }

function checkPredict(word: string, answer: string, p: CaseData['predict']) {
  expect(p.syllables.join('')).toBe(word)
  const composed = p.syllables
    .map((s, i) => (i === p.editSyllable ? replaceJong(s, p.answerJamo) : s))
    .join('')
  expect(composed).toBe(answer)
}

describe('nasalization.json 무결성', () => {
  const list = cases as CaseData[]

  it('사건이 정확히 10건', () => expect(list).toHaveLength(10))
  it('id 중복 없음', () => {
    expect(new Set(list.map(c => c.id)).size).toBe(list.length)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 순수 단일 비음화', (_id, c) => {
    const target = decompose(c.word[c.evidence.targetSyllable]).jong
    const trigger = decompose(c.word[c.evidence.triggerSyllable]).cho
    expect(target).toBe(c.evidence.targetJamo)
    expect(trigger).toBe(c.evidence.triggerJamo)
    expect(TARGETS).toContain(target)
    expect(TRIGGERS).toContain(trigger)
    expect(MAP[target]).toBe(c.predict.answerJamo)
    expect(SURFACES).toContain(c.predict.answerJamo)
    expect(c.change).toBe(`${target} → ${MAP[target]}`)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 예측 조립이 표면형과 일치', (_id, c) => {
    checkPredict(c.word, c.answer, c.predict)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 전이쌍 2개도 순수 비음화·조립 일치', (_id, c) => {
    expect(c.transferWords).toHaveLength(2)
    for (const t of c.transferWords) {
      checkPredict(t.word, t.answer, t.predict)
      const tgt = decompose(t.word[t.predict.editSyllable]).jong
      const trg = decompose(t.word[t.predict.editSyllable + 1]).cho
      expect(TARGETS).toContain(tgt)
      expect(TRIGGERS).toContain(trg)
      expect(MAP[tgt]).toBe(t.predict.answerJamo)
    }
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 4지선다 구성', (_id, c) => {
    expect(c.choices).toHaveLength(4)
    expect(new Set(c.choices).size).toBe(4)
    expect(c.choices).toContain(c.word)
    expect(c.choices).toContain(c.answer)
  })

  it('전이 단어가 본 사건 단어와 겹치지 않음 (전이=처음 보는 단어 보장)', () => {
    const mains = new Set(list.map(c => c.word))
    for (const c of list) for (const t of c.transferWords) expect(mains.has(t.word)).toBe(false)
  })
})
