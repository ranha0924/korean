export type Sprite = 'idle' | 'thinking' | 'smile' | 'frown'

/** 화자 캐릭터 — sori(조수) / chief(강 반장, 팀장 NPC). 플레이어(탐정)는 화면에 등장하지 않는다. */
export type Character = 'sori' | 'chief'

export interface SceneLine { speaker: string; line: string; sprite: Sprite; char?: Character }

/** 표면 변화가 일어나는 자리 / 단서 탭 위치 */
export type Role = 'cho' | 'jong'
export type TriggerRole = 'cho' | 'jung'

/** 발음 규칙(지역) 식별자 */
export type RuleId =
  | 'nasalization'
  | 'liquidization'
  | 'tensification'
  | 'palatalization'
  | 'aspiration'
  | 'linking'
  | 'rnasal'

export interface PredictSpec {
  syllables: string[]      // 원형 음절 배열, 예: ["국","물"]
  editSyllable: number     // 표면 소리를 조립할 음절 인덱스
  answerJamo: string       // 그 자리의 표면형 자모, 예: "ㅇ"
  role?: Role              // 조립 자리 — 받침(jong, 기본) 또는 첫소리(cho)
  drop?: number            // 표면형에서 받침이 탈락하는 음절(구개음화 앞받침 이동). 없으면 미적용
}

export interface TransferWord { word: string; answer: string; predict: PredictSpec }

export interface CaseData {
  id: string
  word: string
  answer: string           // 표면형, 예: "궁물"
  display: string          // "[궁물]"
  ruleId: RuleId
  ruleName: string         // "비음화"
  clause: string           // "표준 발음법 제18항"
  formula: string          // "ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ"
  evidence: {
    targetSyllable: number; targetJamo: string   // 앞 받침 (변화의 실마리/원인이 되는 받침)
    triggerSyllable: number; triggerJamo: string // 뒤 소리 (원인/환경)
    triggerRole?: TriggerRole                     // 뒤 단서의 자리 — 첫소리(cho, 기본) 또는 모음(jung)
  }
  deduce: { question: string; answerJamo: string }
  change: string           // "ㄱ → ㅇ"
  reason: string           // 판결문 이유
  predict: PredictSpec
  transferWords: TransferWord[]  // 정확히 2개
  choices: string[]        // 용의자 좁히기 4지선다 (word·answer 포함)
  hint: string
}

/** 기본 자모 팔레트(비음화·유음화). 규칙별 팔레트는 data/rules.ts 참고 */
export const JAMO_PALETTE = ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ'] as const
export const SPEAKER = '소리'   // 스프라이트 캐릭터 화자명 — 여기 한 곳만 바꾸면 됨
