export const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
export const JUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ']
export const JONG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']

const BASE = 0xac00

export function decompose(syllable: string) {
  const code = syllable.codePointAt(0)
  if (code === undefined || code < BASE || code > 0xd7a3 || syllable.length !== 1)
    throw new Error(`한글 완성형 음절이 아님: ${syllable}`)
  const idx = code - BASE
  return {
    cho: CHO[Math.floor(idx / 588)],
    jung: JUNG[Math.floor((idx % 588) / 28)],
    jong: JONG[idx % 28],
  }
}

export function compose(cho: string, jung: string, jong: string): string {
  const ci = CHO.indexOf(cho), ji = JUNG.indexOf(jung), gi = JONG.indexOf(jong)
  if (ci < 0 || ji < 0 || gi < 0) throw new Error(`조합 불가: ${cho}${jung}${jong}`)
  return String.fromCodePoint(BASE + ci * 588 + ji * 28 + gi)
}

export function replaceJong(syllable: string, jong: string): string {
  const { cho, jung } = decompose(syllable)
  return compose(cho, jung, jong)
}
