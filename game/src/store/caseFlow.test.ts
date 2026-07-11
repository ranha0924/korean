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
})
