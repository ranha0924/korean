import type { RuleId } from './types'

/** 규칙별 '범인'(의인화된 음운 변동) — 수배 파일용 메타데이터 */
export interface Villain {
  id: RuleId | 'boss'
  name: string   // 별명
  alias: string  // 한 줄 이명
  mo: string     // 수법(modus operandi)
  img: string    // 몽타주 경로
}

export const VILLAINS: Record<RuleId, Villain> = {
  nasalization: {
    id: 'nasalization',
    name: '콧소리 도깨비',
    alias: 'ㄱ·ㄷ·ㅂ을 콧소리로 홀리는 요괴',
    mo: '비음 ㄴ·ㅁ 앞의 예사 받침을 ㅇ·ㄴ·ㅁ 콧소리로 바꿔치기한다.',
    img: '/villains/nasalization.webp',
  },
  liquidization: {
    id: 'liquidization',
    name: '물뱀 사기꾼',
    alias: 'ㄴ을 ㄹ로 미끄러뜨리는 협잡꾼',
    mo: 'ㄴ과 ㄹ이 닿는 자리에서 흐르는 소리 ㄹ·ㄹ로 둔갑시킨다.',
    img: '/villains/liquidization.webp',
  },
  tensification: {
    id: 'tensification',
    name: '된소리 망치꾼',
    alias: '예사소리를 된소리로 내리치는 깡패',
    mo: 'ㄱ·ㄷ·ㅂ 받침 뒤 예사소리를 ㄲ·ㄸ·ㅃ·ㅆ·ㅉ으로 굳혀 버린다.',
    img: '/villains/tensification.webp',
  },
  palatalization: {
    id: 'palatalization',
    name: '미끄럼 사기꾼',
    alias: 'ㄷ·ㅌ을 ㅈ·ㅊ으로 흘려보내는 사기꾼',
    mo: '모음 ㅣ 앞에서 받침 ㄷ·ㅌ을 구개음 ㅈ·ㅊ으로 미끄러뜨린다.',
    img: '/villains/palatalization.webp',
  },
  aspiration: {
    id: 'aspiration',
    name: '격음화 방화범',
    alias: 'ㅎ의 뜨거운 숨으로 소리를 태우는 방화범',
    mo: 'ㅎ이 ㄱ·ㄷ·ㅂ·ㅈ과 부딪치면 거센소리 ㅋ·ㅌ·ㅍ·ㅊ으로 불붙인다.',
    img: '/villains/aspiration.webp',
  },
  linking: {
    id: 'linking',
    name: '연음 밀수꾼',
    alias: '받침을 뒤로 빼돌리는 밀수꾼',
    mo: '모음을 만난 받침을 슬쩍 뒤 음절 첫소리 자리로 넘겨 버린다.',
    img: '/villains/linking.webp',
  },
  rnasal: {
    id: 'rnasal',
    name: '종탑 종지기',
    alias: 'ㄹ을 ㄴ으로 잠재우는 종지기',
    mo: 'ㅁ·ㅇ 받침 뒤에 오는 ㄹ을 콧소리 ㄴ으로 눌러 버린다.',
    img: '/villains/rnasal.webp',
  },
}

/** 흑막 — 최종 보스 */
export const BOSS: Villain = {
  id: 'boss',
  name: '소리 도둑',
  alias: '모든 음운 변동의 배후',
  mo: '여러 수법을 한 단어에 겹쳐 소리의 진실을 통째로 훔친다.',
  img: '/villains/boss.webp',
}
