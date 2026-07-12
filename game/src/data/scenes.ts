import { decompose } from '../lib/hangul'
import type { CaseData, SceneLine, Sprite } from './types'
import { SPEAKER } from './types'
import { RULES } from './rules'

export type Phase5 = 'intro' | 'inspect' | 'inspectHint' | 'deduce' | 'transfer' | 'verdict'

const L = (line: string, sprite: Sprite): SceneLine => ({ speaker: SPEAKER, line, sprite })
/** 강 반장(팀장 NPC) 대사 — 표시 이름은 DialogueBox에서 '강 반장'으로 고정된다. */
const C = (line: string, sprite: Sprite): SceneLine => ({ speaker: '강 반장', line, sprite, char: 'chief' })

/** 마지막 글자의 받침 유무로 조사를 고른다: josa('국물','이라는','라는') → '이라는' */
export function josa(word: string, withJong: string, withoutJong: string): string {
  try {
    return decompose(word[word.length - 1]).jong ? withJong : withoutJong
  } catch {
    return withJong // 비완성형 글자는 데이터에 없음 — 안전 기본값
  }
}

export function defaultScenes(c: CaseData, transferWord: string): Record<Phase5, SceneLine[]> {
  const rule = RULES[c.ruleId]
  const tgt = c.evidence.targetJamo
  const trg = c.evidence.triggerJamo
  const askSpot = c.predict.role === 'cho' ? '바뀌는 첫소리' : '바뀌는 받침'
  return {
    intro: [
      C(`흠…. '${c.word}' 사건이라. 글자와 소리가 어긋났군. 자네가 맡게, 탐정.`, 'thinking'),
      L(`탐정님, 신고가 들어왔어요. '${c.word}'${josa(c.word, '이라는', '라는')} 단어인데… 소리가 글자와 다르대요.`, 'idle'),
      L(`단어를 눌러서 수상한 부분을 찾아볼까요?`, 'thinking'),
    ],
    inspect: [
      L(rule.copy.tell(tgt, trg), 'thinking'),
      L(`그럼 이 단어, 실제로는 어떻게 소리 날까요? ${askSpot}을(를) 직접 맞춰 보세요.`, 'idle'),
    ],
    inspectHint: [L(`단어에서 수상한 소리 두 개를 찾아 눌러 보세요. ${rule.copy.contactHint}`, 'thinking')],
    deduce: [L('좋아요. 찾은 단서로 정리해 볼까요?', 'thinking')],
    transfer: [
      L(`규칙이 정말 맞다면, 처음 보는 단어도 설명돼야겠죠? '${transferWord}'${josa(transferWord, '은요', '는요')}?`, 'thinking'),
    ],
    verdict: [
      L(`사건 종결! 범인은 ${c.ruleName}${josa(c.ruleName, '이었어요', '였어요')}. (${c.clause})`, 'smile'),
    ],
  }
}

export type ReactionKey = 'wrongPredict' | 'wrongDeduce' | 'wrongTransfer' | 'transferOk'

/** 오답/성공 시 끼어드는 리액션 대사 — 도출 오답만 규칙별로 달라진다. */
export function reactionsFor(c: CaseData): Record<ReactionKey, SceneLine> {
  return {
    wrongPredict: L('음… 그건 아닌 것 같아요. 단서를 다시 볼까요? 힌트가 필요하면 "용의자 좁히기"를 눌러요.', 'frown'),
    wrongDeduce: L(RULES[c.ruleId].copy.deduceReact, 'frown'),
    wrongTransfer: L('아쉬워요… 수법을 아직 완전히 익히지 못했네요. 이 사건은 미제로 남겨 둘게요.', 'frown'),
    transferOk: L('역시! 같은 범인의 소행이 맞았어요.', 'smile'),
  }
}

/** 판결 시 팀장(플레이어) 마무리 대사 — 해결=웃음, 미제=찡그림 */
export function chiefVerdict(transferDone: boolean): SceneLine {
  return transferDone
    ? C('흠…. 깔끔하군. 잘했네, 탐정.', 'smile')
    : C('쯧…. 이번엔 놓쳤어. 이 사건은 미제로 남겨 두지.', 'frown')
}
