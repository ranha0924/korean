import type { RuleId } from './types'

export type BgKey = 'alley' | 'office' | 'station' | 'lab' | 'warehouse' | 'forge' | 'bridge' | 'belltower'
export type AccentKey = 'gold' | 'teal' | 'stamp' | 'plum' | 'ember' | 'river' | 'moss'

/** 지역 강조색 실제 hex — 무대 틴트 오버레이 등 인라인 스타일용 */
export const ACCENT_HEX: Record<AccentKey, string> = {
  gold: '#D2A02C',
  teal: '#2E8B84',
  stamp: '#B94A3E',
  plum: '#8172A6',
  ember: '#C2622C',
  river: '#3C6E8F',
  moss: '#5F7A3A',
}

export interface RuleDef {
  id: RuleId
  name: string
  clause: string
  formula: string
  /** 예측·도출 단계 자모 팔레트 */
  palette: string[]
  region: { title: string; place: string; tagline: string; bg: BgKey; accent: AccentKey }
  copy: {
    /** 뒤 단서(원인 소리)를 부르는 이름 */
    triggerNoun: string
    /** inspect 첫 줄: 두 단서가 접촉했음을 알림 */
    tell: (targetJamo: string, triggerJamo: string) => string
    /** inspectHint: 무엇을 눌러야 하는지 */
    contactHint: string
    /** 도출 오답 시 리액션 */
    deduceReact: string
  }
}

const BASE = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ']

export const RULES: Record<RuleId, RuleDef> = {
  nasalization: {
    id: 'nasalization',
    name: '비음화',
    clause: '표준 발음법 제18항',
    formula: 'ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ',
    palette: BASE,
    region: { title: '비음화 골목', place: '골목', tagline: '콧소리가 옆 소리를 물들이는 뒷골목', bg: 'alley', accent: 'gold' },
    copy: {
      triggerNoun: '비음',
      tell: (t, g) => `받침 ${t} 바로 뒤에… 비음 ${g}이 있네요. 수상한데요?`,
      contactHint: '받침과, 바로 뒤 음절의 첫소리예요.',
      deduceReact: '아까 찾은 단서를 떠올려 봐요. 콧소리 앞에서는 어떻게 됐죠?',
    },
  },
  liquidization: {
    id: 'liquidization',
    name: '유음화',
    clause: '표준 발음법 제20항',
    formula: 'ㄴ + ㄹ / ㄹ + ㄴ → ㄹ·ㄹ',
    palette: BASE,
    region: { title: '유음화 역', place: '역', tagline: 'ㄹ이 드나드는 밤의 정거장', bg: 'station', accent: 'teal' },
    copy: {
      triggerNoun: '유음 ㄹ',
      tell: (t, g) => `받침 ${t}과 첫소리 ${g}이 맞붙었어요. 흐르는 소리 ㄹ의 기운이 번지는데요?`,
      contactHint: '받침과, 바로 뒤 음절의 첫소리예요.',
      deduceReact: '두 소리가 만나면 어느 쪽으로 닮아갔죠? 흐르는 소리 ㄹ을 떠올려 봐요.',
    },
  },
  tensification: {
    id: 'tensification',
    name: '된소리되기',
    clause: '표준 발음법 제23항',
    formula: 'ㄱ·ㄷ·ㅂ 받침 뒤 예사소리 → 된소리(ㄲ·ㄸ·ㅃ·ㅆ·ㅉ)',
    palette: ['ㄱ', 'ㄲ', 'ㄷ', 'ㄸ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅈ', 'ㅉ'],
    region: { title: '된소리 창고', place: '창고', tagline: '소리가 딱딱하게 굳는 부둣가 창고', bg: 'warehouse', accent: 'stamp' },
    copy: {
      triggerNoun: '예사소리',
      tell: (t, g) => `받침 ${t} 뒤의 예사소리 ${g}… 소리가 딱딱하게 뭉치는데요?`,
      contactHint: '받침과, 바로 뒤 음절의 첫소리예요.',
      deduceReact: '앞 받침에 막힌 뒤, 예사소리가 어떻게 터졌죠? 된소리를 떠올려 봐요.',
    },
  },
  palatalization: {
    id: 'palatalization',
    name: '구개음화',
    clause: '표준 발음법 제17항',
    formula: 'ㄷ·ㅌ 받침 + 모음 ㅣ → ㅈ·ㅊ',
    palette: ['ㄷ', 'ㅈ', 'ㅌ', 'ㅊ', 'ㄴ', 'ㅇ'],
    region: { title: '구개음화 연구소', place: '연구소', tagline: 'ㄷ·ㅌ이 ㅣ를 만나 미끄러지는 실험실', bg: 'lab', accent: 'plum' },
    copy: {
      triggerNoun: '모음 ㅣ',
      tell: (t, g) => `받침 ${t} 뒤에 모음 ${g}가 붙었어요. 받침이 앞으로 미끄러지려 해요.`,
      contactHint: '받침과, 바로 뒤의 모음 ㅣ예요.',
      deduceReact: '받침 ㄷ·ㅌ이 모음 ㅣ를 만나면 무슨 소리로 미끄러지죠?',
    },
  },
  aspiration: {
    id: 'aspiration',
    name: '격음화',
    clause: '표준 발음법 제12항',
    formula: 'ㅎ + ㄱ·ㄷ·ㅂ·ㅈ → ㅋ·ㅌ·ㅍ·ㅊ',
    palette: ['ㄱ', 'ㅋ', 'ㄷ', 'ㅌ', 'ㅂ', 'ㅍ', 'ㅈ', 'ㅊ', 'ㅎ'],
    region: { title: '격음화 대장간', place: '대장간', tagline: 'ㅎ의 뜨거운 숨이 소리를 달구는 밤의 대장간', bg: 'forge', accent: 'ember' },
    copy: {
      triggerNoun: '거센 짝',
      tell: (t, g) => `받침 ${t} 뒤에 ${g}이 왔어요. 뜨거운 숨이 확 터지려는데요?`,
      contactHint: '받침과, 바로 뒤 음절의 첫소리예요.',
      deduceReact: 'ㅎ이 옆 소리와 부딪치면 어떻게 거세졌죠? 거센소리를 떠올려 봐요.',
    },
  },
  linking: {
    id: 'linking',
    name: '연음',
    clause: '표준 발음법 제13항',
    formula: '받침 + 모음 → 받침이 뒤 음절 첫소리로',
    palette: ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ'],
    region: { title: '연음 구름다리', place: '구름다리', tagline: '받침이 강을 건너 뒤로 이어지는 밤의 구름다리', bg: 'bridge', accent: 'river' },
    copy: {
      triggerNoun: '모음',
      tell: (t, g) => `받침 ${t} 뒤에 모음 ${g}가 붙었어요. 받침이 슬며시 뒤 음절로 건너가려 해요.`,
      contactHint: '받침과, 바로 뒤 음절의 모음이에요.',
      deduceReact: '받침이 모음을 만나면 어디로 갔죠? 뒤 음절 첫소리 자리를 떠올려 봐요.',
    },
  },
  rnasal: {
    id: 'rnasal',
    name: 'ㄹ의 비음화',
    clause: '표준 발음법 제19항',
    formula: 'ㅁ·ㅇ 받침 + ㄹ → ㄴ',
    palette: BASE,
    region: { title: 'ㄹ비음화 종탑', place: '종탑', tagline: 'ㄹ이 콧소리로 울려 퍼지는 밤의 종탑', bg: 'belltower', accent: 'moss' },
    copy: {
      triggerNoun: '유음 ㄹ',
      tell: (t, g) => `받침 ${t} 뒤에 흐르는 소리 ${g}이 왔어요. 콧소리 기운에 눌리는데요?`,
      contactHint: '받침과, 바로 뒤 음절의 첫소리예요.',
      deduceReact: '콧소리 받침 뒤에서 ㄹ은 무슨 소리로 바뀌었죠? 콧소리 ㄴ을 떠올려 봐요.',
    },
  },
}

/** 지도·목록에서 지역을 보여줄 순서 */
export const RULE_ORDER: RuleId[] = ['nasalization', 'liquidization', 'tensification', 'palatalization', 'aspiration', 'linking', 'rnasal']
