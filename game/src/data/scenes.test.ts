import { describe, it, expect } from 'vitest'
import { josa, defaultScenes } from './scenes'
import cases from './nasalization.json'
import type { CaseData } from './types'

const list = cases as CaseData[]
const 국물 = list[0]
const 업무 = list.find((c) => c.word === '업무')!

describe('josa', () => {
  it('받침 있음 → 이라는', () => expect(josa('국물', '이라는', '라는')).toBe('이라는'))
  it('받침 없음 → 라는', () => expect(josa('업무', '이라는', '라는')).toBe('라는'))
})

describe('defaultScenes 조사 일치', () => {
  // intro[0]=팀장 독백, intro[1]=소리 신고 보고
  it("국물 intro → '국물'이라는", () =>
    expect(defaultScenes(국물, '먹물').intro[1].line).toContain("'국물'이라는"))
  it("업무 intro → '업무'라는", () =>
    expect(defaultScenes(업무, '입문').intro[1].line).toContain("'업무'라는"))
  it("받침 전이어 → '먹물'은요?", () =>
    expect(defaultScenes(국물, '먹물').transfer[0].line).toContain("'먹물'은요?"))
  it("모음 끝 전이어 → '막내'는요?", () =>
    expect(defaultScenes(국물, '막내').transfer[0].line).toContain("'막내'는요?"))
  it('verdict → 비음화였어요', () =>
    expect(defaultScenes(국물, '먹물').verdict[0].line).toContain('비음화였어요'))
})
