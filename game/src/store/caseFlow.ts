import type { CaseData } from '../data/types'

export type Phase = 'intro' | 'inspect' | 'predict' | 'deduce' | 'transfer' | 'verdict'
export type Reaction = 'wrongPredict' | 'wrongDeduce' | 'wrongTransfer' | 'transferOk' | null

export interface FlowState {
  phase: Phase
  found: { target: boolean; trigger: boolean }
  predictWrong: number
  usedChoices: boolean
  deduceWrong: number
  transferWrong: number
  transferDone: boolean
  reaction: Reaction
}

export type FlowAction =
  | { type: 'DIALOGUE_DONE' }
  | { type: 'TAP_JAMO'; syllable: number; role: 'cho' | 'jong' | 'jung'; jamo: string }
  | { type: 'PREDICT_PICK'; jamo: string }
  | { type: 'OPEN_CHOICES' }
  | { type: 'CHOICE_PICK'; word: string }
  | { type: 'DEDUCE_PICK'; jamo: string }
  | { type: 'TRANSFER_PICK'; jamo: string }

export function initialFlow(): FlowState {
  return {
    phase: 'intro',
    found: { target: false, trigger: false },
    predictWrong: 0,
    usedChoices: false,
    deduceWrong: 0,
    transferWrong: 0,
    transferDone: false,
    reaction: null,
  }
}

export function flowReducer(s: FlowState, a: FlowAction, c: CaseData): FlowState {
  switch (a.type) {
    case 'DIALOGUE_DONE':
      return s.phase === 'intro' ? { ...s, phase: 'inspect', reaction: null } : { ...s, reaction: null }

    case 'TAP_JAMO': {
      if (s.phase !== 'inspect') return s
      const e = c.evidence
      const triggerRole = e.triggerRole ?? 'cho'
      const isTarget = a.syllable === e.targetSyllable && a.role === 'jong' && a.jamo === e.targetJamo
      const isTrigger = a.syllable === e.triggerSyllable && a.role === triggerRole && a.jamo === e.triggerJamo
      if (!isTarget && !isTrigger) return s
      const found = { target: s.found.target || isTarget, trigger: s.found.trigger || isTrigger }
      return { ...s, found, phase: found.target && found.trigger ? 'predict' : 'inspect' }
    }

    case 'PREDICT_PICK': {
      if (s.phase !== 'predict') return s
      if (a.jamo === c.predict.answerJamo) return { ...s, phase: 'deduce', reaction: null }
      return { ...s, predictWrong: s.predictWrong + 1, reaction: 'wrongPredict' }
    }

    case 'OPEN_CHOICES':
      return s.phase === 'predict' ? { ...s, usedChoices: true } : s

    case 'CHOICE_PICK': {
      if (s.phase !== 'predict') return s
      if (a.word === c.answer) return { ...s, phase: 'deduce', reaction: null }
      return { ...s, predictWrong: s.predictWrong + 1, reaction: 'wrongPredict' }
    }

    case 'DEDUCE_PICK': {
      if (s.phase !== 'deduce') return s
      if (a.jamo === c.deduce.answerJamo) return { ...s, phase: 'transfer', reaction: null }
      return { ...s, deduceWrong: s.deduceWrong + 1, reaction: 'wrongDeduce' }
    }

    case 'TRANSFER_PICK': {
      if (s.phase !== 'transfer') return s
      const ok = a.jamo === c.transferWords[0].predict.answerJamo
      return {
        ...s,
        phase: 'verdict',
        transferDone: ok,
        transferWrong: ok ? s.transferWrong : s.transferWrong + 1,
        reaction: ok ? 'transferOk' : 'wrongTransfer',
      }
    }

    default:
      return s
  }
}
