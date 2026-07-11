export type Sprite = 'idle' | 'thinking' | 'smile' | 'frown'

export interface SceneLine { speaker: string; line: string; sprite: Sprite }

export interface PredictSpec {
  syllables: string[]      // 원형 음절 배열, 예: ["국","물"]
  editSyllable: number     // 받침을 조립할 음절 인덱스
  answerJamo: string       // 표면형 받침, 예: "ㅇ"
}

export interface TransferWord { word: string; answer: string; predict: PredictSpec }

export interface CaseData {
  id: string
  word: string
  answer: string           // 표면형, 예: "궁물"
  display: string          // "[궁물]"
  ruleId: 'nasalization'
  ruleName: '비음화'
  clause: '표준 발음법 제18항'
  formula: 'ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ'
  evidence: {
    targetSyllable: number; targetJamo: string   // 받침 (변하는 소리)
    triggerSyllable: number; triggerJamo: string // 뒤 음절 첫소리 (원인)
  }
  deduce: { question: string; answerJamo: string }
  change: string           // "ㄱ → ㅇ"
  reason: string           // 판결문 이유
  predict: PredictSpec
  transferWords: TransferWord[]  // 정확히 2개
  choices: string[]        // 용의자 좁히기 4지선다 (word·answer 포함)
  hint: string
}

export const JAMO_PALETTE = ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ'] as const
export const SPEAKER = '소리'   // 스프라이트 캐릭터 화자명 — 여기 한 곳만 바꾸면 됨
