import { describe, it, expect } from 'vitest'
import { decompose, compose, replaceJong } from './hangul'

describe('hangul', () => {
  it('decomposes 국 into ㄱㅜㄱ', () => {
    expect(decompose('국')).toEqual({ cho: 'ㄱ', jung: 'ㅜ', jong: 'ㄱ' })
  })
  it('decomposes 무 with empty jong', () => {
    expect(decompose('무')).toEqual({ cho: 'ㅁ', jung: 'ㅜ', jong: '' })
  })
  it('composes ㄱㅜㅇ into 궁', () => {
    expect(compose('ㄱ', 'ㅜ', 'ㅇ')).toBe('궁')
  })
  it('round-trips every syllable of 발음탐정', () => {
    for (const s of '발음탐정') {
      const { cho, jung, jong } = decompose(s)
      expect(compose(cho, jung, jong)).toBe(s)
    }
  })
  it('replaceJong turns 국 into 궁', () => {
    expect(replaceJong('국', 'ㅇ')).toBe('궁')
  })
  it('throws on non-syllable input', () => {
    expect(() => decompose('a')).toThrow()
  })
})
