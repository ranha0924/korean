import { describe, it, expect } from 'vitest'
import { initialFlow, flowReducer, type FlowState, type FlowAction } from './caseFlow'
import cases from '../data/nasalization.json'
import type { CaseData } from '../data/types'

const c = (cases as CaseData[])[0] // 국물

function run(s: FlowState, actions: FlowAction[]): FlowState {
  return actions.reduce((st, a) => flowReducer(st, a, c), s)
}

describe('caseFlow', () => {
  it('행복 경로: 3배지 조건 유지하며 verdict 도달', () => {
    let s = initialFlow()
    expect(s.phase).toBe('intro')
    s = run(s, [
      { type: 'DIALOGUE_DONE' },                                   // → inspect
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' }, // 단서1
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },  // 단서2 → predict
      { type: 'PREDICT_PICK', jamo: 'ㅇ' },                         // → deduce
      { type: 'DEDUCE_PICK', jamo: 'ㅇ' },                          // → transfer
      { type: 'TRANSFER_PICK', jamo: 'ㅇ' },                        // → verdict
    ])
    expect(s.phase).toBe('verdict')
    expect(s.transferDone).toBe(true)
    expect(s.usedChoices).toBe(false)
    expect(s.deduceWrong).toBe(0)
  })

  it('잘못된 자모 탭은 단서로 인정 안 됨', () => {
    let s = run(initialFlow(), [{ type: 'DIALOGUE_DONE' }])
    s = flowReducer(s, { type: 'TAP_JAMO', syllable: 0, role: 'cho', jamo: 'ㄱ' }, c)
    expect(s.found).toEqual({ target: false, trigger: false })
  })

  it('predict 오답 → predictWrong 증가, 리액션', () => {
    let s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'PREDICT_PICK', jamo: 'ㄴ' },
    ])
    expect(s.phase).toBe('predict')
    expect(s.predictWrong).toBe(1)
    expect(s.reaction).toBe('wrongPredict')
  })

  it('용의자 좁히기: 정답 단어 선택 시 진행하되 usedChoices 기록', () => {
    let s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'OPEN_CHOICES' },
      { type: 'CHOICE_PICK', word: '궁물' },
    ])
    expect(s.phase).toBe('deduce')
    expect(s.usedChoices).toBe(true)
  })

  it('전이 오답 → verdict로 가되 미제(transferDone=false)', () => {
    let s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'PREDICT_PICK', jamo: 'ㅇ' },
      { type: 'DEDUCE_PICK', jamo: 'ㅇ' },
      { type: 'TRANSFER_PICK', jamo: 'ㅁ' },
    ])
    expect(s.phase).toBe('verdict')
    expect(s.transferDone).toBe(false)
    expect(s.reaction).toBe('wrongTransfer')
  })

  describe('국면 가드: 엉뚱한 국면의 액션은 아무 효과가 없다', () => {
    it('PREDICT_PICK을 inspect 국면에서 보내면 상태 불변', () => {
      const before = run(initialFlow(), [{ type: 'DIALOGUE_DONE' }]) // → inspect
      const after = flowReducer(before, { type: 'PREDICT_PICK', jamo: 'ㅇ' }, c)
      expect(after).toEqual(before)
    })

    it('TAP_JAMO를 predict 국면에서 보내면 상태 불변', () => {
      const before = run(initialFlow(), [
        { type: 'DIALOGUE_DONE' },
        { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
        { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      ]) // → predict
      expect(before.phase).toBe('predict')
      const after = flowReducer(before, { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' }, c)
      expect(after).toEqual(before)
    })

    it('DEDUCE_PICK을 predict 국면에서 보내면 상태 불변', () => {
      const before = run(initialFlow(), [
        { type: 'DIALOGUE_DONE' },
        { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
        { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      ]) // → predict
      const after = flowReducer(before, { type: 'DEDUCE_PICK', jamo: 'ㅇ' }, c)
      expect(after).toEqual(before)
    })
  })

  it('deduce 오답 → 국면 유지, deduceWrong 증가, wrongDeduce 리액션', () => {
    const s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'PREDICT_PICK', jamo: 'ㅇ' },
      { type: 'DEDUCE_PICK', jamo: 'ㄴ' }, // c.deduce.answerJamo는 'ㅇ'
    ])
    expect(s.phase).toBe('deduce')
    expect(s.deduceWrong).toBe(1)
    expect(s.reaction).toBe('wrongDeduce')
  })

  it('용의자 좁히기: 오답 후 정답 — OPEN_CHOICES로 usedChoices 기록, 오답은 predict에 머물며 predictWrong 증가, 정답은 deduce로 진행', () => {
    let s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'OPEN_CHOICES' },
    ])
    expect(s.usedChoices).toBe(true)

    s = flowReducer(s, { type: 'CHOICE_PICK', word: '군물' }, c) // c.answer는 '궁물' — 오답
    expect(s.phase).toBe('predict')
    expect(s.predictWrong).toBe(1)
    expect(s.reaction).toBe('wrongPredict')

    s = flowReducer(s, { type: 'CHOICE_PICK', word: c.answer }, c) // 정답
    expect(s.phase).toBe('deduce')
  })

  it('전이 오답 회계: verdict 도달·transferDone=false·transferWrong=1·wrongTransfer 리액션', () => {
    const s = run(initialFlow(), [
      { type: 'DIALOGUE_DONE' },
      { type: 'TAP_JAMO', syllable: 0, role: 'jong', jamo: 'ㄱ' },
      { type: 'TAP_JAMO', syllable: 1, role: 'cho', jamo: 'ㅁ' },
      { type: 'PREDICT_PICK', jamo: 'ㅇ' },
      { type: 'DEDUCE_PICK', jamo: 'ㅇ' },
      { type: 'TRANSFER_PICK', jamo: 'ㄴ' }, // transferWords[0].predict.answerJamo는 'ㅇ' — 오답
    ])
    expect(s.phase).toBe('verdict')
    expect(s.transferDone).toBe(false)
    expect(s.transferWrong).toBe(1)
    expect(s.reaction).toBe('wrongTransfer')
  })
})
