# 발음탐정 Phase 0 (비음화 MVP) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 비음화 1규칙·10사건으로 "접수→조사→추리(예측+도출)→재확인(전이)→정리" 5국면 수사 루프가 재미있고 실제로 학습되는지 검증하는 VN 스타일 웹 게임을 만든다.

**Architecture:** Vite+React SPA(라우터 없음, 화면 상태머신). 문제는 JSON 데이터, 진행도는 localStorage(zustand persist). VN 레이어(스프라이트 4종 + 타자기 대화창)가 5국면 위에 얹힌다. 정답 판정·숙련도·연속일수는 전부 순수 함수로 분리해 Vitest로 TDD.

**Tech Stack:** Vite 7 · React 19 · TypeScript · Tailwind CSS v4(@tailwindcss/vite) · zustand 5(persist) · Vitest 3 + @testing-library/react · WebAudio(효과음 합성, 파일 없음)

**Spec:** [발음탐정_기획서_v3.md](../../../발음탐정_기획서_v3.md) §2(추리 3요소), §4(5국면), §11(데이터), §15(Phase 0 스코프)

## Global Constraints

- 모든 사용자 노출 문구는 한국어. 게임 용어(범인·단서) 옆에 시험 용어(비음화, 표준발음법 제18항) **항상 병기** (v3 §8 — Phase 0는 토글 없이 상시 병기).
- 정답 판정에 AI·외부 API 절대 사용 금지. 런타임 네트워크 요청 0건, 모든 에셋 로컬 (v3 §13).
- 문제 데이터는 **순수 단일 공정 비음화만**: 원형 받침 ∈ {ㄱ,ㄷ,ㅂ}, 뒤 초성 ∈ {ㄴ,ㅁ}, 표면 받침 ∈ {ㅇ,ㄴ,ㅁ}. 데이터 무결성 테스트가 이를 기계 검증한다 (v3 §14).
- 4지선다(`choices`)는 기본 노출 금지 — "용의자 좁히기" 힌트를 눌렀을 때만 (v3 §2). 사용 시 예측 배지 미획득.
- 전이 문항은 사건 종결 조건. 숙련도 % = 전이 정답률로만 계산 (v3 §7).
- 스프라이트 4종 고정: `idle`(가만히)·`thinking`(추리)·`smile`(웃음)·`frown`(찡그림). 원본: `assets/sprites/detective_*.png` (1792×2400 투명 PNG).
- **가정(사용자가 뒤집을 수 있음):** 4종 스프라이트 캐릭터 = 조수 **'소리'**(발음수사대 소속 동료 탐정, 탐정복 착용). 플레이어는 화면에 안 나오는 '탐정님'. 이름만 바꾸면 되는 구조로 구현(스프라이트 경로·화자명을 상수 1곳에).
- git 저장소 루트 = `/Users/ranha/Desktop/korean`, 앱 = `game/` 하위 디렉터리.
- Node 24 / npm 11 (확인됨).

## File Structure

```
korean/                          (git 루트 — 기획서, assets 포함해 커밋)
├── 발음탐정_기획서_v3.md
├── assets/sprites/              (원본 스프라이트 — 보관용)
└── game/                        (Vite 앱)
    ├── public/
    │   ├── sprites/             sori_idle.png · sori_thinking.png · sori_smile.png · sori_frown.png (높이 1200 축소본)
    │   └── bg/alley.png         (비음화 골목 배경 — 기존 생성분 330dbd7c 다운로드; 실패 시 CSS 그라디언트 폴백)
    └── src/
        ├── lib/hangul.ts        음절 분해/조합 (순수)
        ├── lib/audio.ts         WebAudio 효과음 3종 (blip/buzz/stamp)
        ├── data/types.ts        CaseData·SceneLine 등 타입
        ├── data/nasalization.json  사건 10건 (전이쌍 각 2)
        ├── data/scenes.ts       국면별 기본 대사 템플릿 (+사건 001 전용 대사)
        ├── data/integrity.test.ts  데이터 무결성 테스트 (§14 기계 검수)
        ├── store/helpers.ts     mastery/streak/badge 순수 함수
        ├── store/progress.ts    zustand persist 스토어
        ├── store/caseFlow.ts    5국면 상태머신 reducer (순수)
        ├── components/DialogueBox.tsx   타자기 대화창 (useTypewriter 훅 포함)
        ├── components/SpriteStage.tsx   배경+스프라이트(감정별 교체)
        ├── components/JamoPalette.tsx   자모 8키 팔레트
        ├── components/WordInspect.tsx   조사: 음절→자모 터치
        ├── components/PredictBuilder.tsx 예측/전이: 받침 조립
        ├── components/ChoiceModal.tsx   용의자 좁히기(4지선다)
        ├── components/VerdictCard.tsx   판결 카드+배지
        ├── screens/Home.tsx     사건 목록·숙련도·연속일수
        ├── screens/CasePlay.tsx 5국면 오케스트레이션
        ├── App.tsx / main.tsx / index.css
```

---

### Task 0: 저장소·스캐폴드·에셋 준비

**Files:**
- Create: `/Users/ranha/Desktop/korean/.gitignore`, `game/` (Vite 스캐폴드), `game/vitest.config.ts`, `game/public/sprites/*`, `game/public/bg/alley.png`, `.claude/launch.json`

**Interfaces:**
- Produces: 실행 가능한 빈 앱(`npm run dev`), 테스트 러너(`npm test`), 축소된 스프라이트 4종(`/sprites/sori_*.png`), 배경 1종(`/bg/alley.png`)

- [ ] **Step 1: git 초기화 + 기존 산출물 커밋**

```bash
cd /Users/ranha/Desktop/korean
git init -b main
printf 'node_modules/\ndist/\n.DS_Store\n' > .gitignore
git add .gitignore 발음탐정_기획서_v2.md 발음탐정_기획서_v3.md assets/ docs/
git commit -m "docs: 기획서 v2/v3, 스프라이트 원본, Phase 0 구현 계획"
```

- [ ] **Step 2: Vite 앱 생성 + 의존성**

```bash
cd /Users/ranha/Desktop/korean
npm create vite@latest game -- --template react-ts
cd game
npm install
npm install zustand tailwindcss @tailwindcss/vite
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/node
```

- [ ] **Step 3: Tailwind v4 + Vitest 설정**

`game/vite.config.ts` 전체 교체:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

`game/src/index.css` 전체 교체:
```css
@import "tailwindcss";

@theme {
  --color-navy: #16233F;
  --color-ivory: #EFE4C6;
  --color-mustard: #D2A02C;
  --color-casered: #B94A3E;
  --color-teal: #2E8B84;
}
```

`game/vitest.config.ts` 생성:
```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/test-setup.ts', globals: true },
})
```

`game/src/test-setup.ts` 생성:
```ts
import '@testing-library/jest-dom/vitest'
```

`game/package.json`의 scripts에 추가: `"test": "vitest run", "test:watch": "vitest"`

- [ ] **Step 4: 스프라이트 축소 + 배경 다운로드**

```bash
mkdir -p /Users/ranha/Desktop/korean/game/public/sprites /Users/ranha/Desktop/korean/game/public/bg
cd /Users/ranha/Desktop/korean/assets/sprites
for e in idle thinking smile frown; do
  sips -Z 1200 detective_$e.png --out /Users/ranha/Desktop/korean/game/public/sprites/sori_$e.png
done
curl -sS -o /Users/ranha/Desktop/korean/game/public/bg/alley.png \
  "https://d8j0ntlcm91z4.cloudfront.net/user_3Ft7J99VZpqixI61Z0zxEss998y/hf_20260711_014058_330dbd7c-ab35-4a0c-bcc4-a35f50ef87a9.png"
sips -Z 1600 /Users/ranha/Desktop/korean/game/public/bg/alley.png
```
Expected: sprites 4개 각 ≤1.5MB, alley.png 존재. (curl 실패 시: 배경 없이 진행 — SpriteStage가 navy 그라디언트 폴백을 이미 가짐.)

- [ ] **Step 5: launch.json + 스모크 확인 + 커밋**

`/Users/ranha/Desktop/korean/.claude/launch.json` 생성:
```json
{
  "version": "0.0.1",
  "configurations": [
    { "name": "game", "runtimeExecutable": "npm", "runtimeArgs": ["run", "dev", "--prefix", "game"], "port": 5173 }
  ]
}
```

Run: `cd game && npm run build` → Expected: 빌드 성공.
```bash
cd /Users/ranha/Desktop/korean
git add -A && git commit -m "chore: Vite+Tailwind+Vitest 스캐폴드, 스프라이트/배경 에셋"
```

---

### Task 1: 한글 음절 분해/조합 유틸

**Files:**
- Create: `game/src/lib/hangul.ts`
- Test: `game/src/lib/hangul.test.ts`

**Interfaces:**
- Produces:
  - `decompose(syllable: string): { cho: string; jung: string; jong: string }` (jong 없으면 `''`)
  - `compose(cho: string, jung: string, jong: string): string`
  - `replaceJong(syllable: string, jong: string): string`
  - `CHO`, `JUNG`, `JONG` 상수 배열 (JONG[0]==='')

- [ ] **Step 1: 실패하는 테스트 작성**

`game/src/lib/hangul.test.ts`:
```ts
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
```

- [ ] **Step 2: 실패 확인** — Run: `cd game && npx vitest run src/lib/hangul.test.ts` → Expected: FAIL (모듈 없음)

- [ ] **Step 3: 구현**

`game/src/lib/hangul.ts`:
```ts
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
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/lib/hangul.test.ts` → Expected: PASS 6/6

- [ ] **Step 5: 커밋** — `git add game/src/lib && git commit -m "feat: 한글 음절 분해/조합 유틸"`

---

### Task 2: 데이터 모델 + 사건 10건 + 무결성 테스트

**Files:**
- Create: `game/src/data/types.ts`, `game/src/data/nasalization.json`, `game/src/data/scenes.ts`
- Test: `game/src/data/integrity.test.ts`

**Interfaces:**
- Consumes: `replaceJong`, `decompose` (Task 1)
- Produces:
  - `CaseData`, `SceneLine`, `Sprite`, `PredictSpec`, `TransferWord` 타입 (아래 정의 그대로)
  - `nasalization.json`: `CaseData[]` 10건
  - `defaultScenes(c: CaseData, transferWord: string): Record<Phase5, SceneLine[]>` — 국면별 대사 (사건별 `scenes` 오버라이드 병합)
  - `JAMO_PALETTE = ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ']`

- [ ] **Step 1: 타입 정의**

`game/src/data/types.ts`:
```ts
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
```

- [ ] **Step 2: 무결성 테스트 작성 (기획서 §14의 기계 검수)**

`game/src/data/integrity.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import cases from './nasalization.json'
import { decompose, replaceJong } from '../lib/hangul'
import type { CaseData } from './types'

const TARGETS = ['ㄱ', 'ㄷ', 'ㅂ']      // 원형 받침 허용 집합 (순수 비음화)
const TRIGGERS = ['ㄴ', 'ㅁ']
const SURFACES = ['ㅇ', 'ㄴ', 'ㅁ']
const MAP: Record<string, string> = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' }

function checkPredict(word: string, answer: string, p: CaseData['predict']) {
  expect(p.syllables.join('')).toBe(word)
  const composed = p.syllables
    .map((s, i) => (i === p.editSyllable ? replaceJong(s, p.answerJamo) : s))
    .join('')
  expect(composed).toBe(answer)
}

describe('nasalization.json 무결성', () => {
  const list = cases as CaseData[]

  it('사건이 정확히 10건', () => expect(list).toHaveLength(10))
  it('id 중복 없음', () => {
    expect(new Set(list.map(c => c.id)).size).toBe(list.length)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 순수 단일 비음화', (_id, c) => {
    const target = decompose(c.word[c.evidence.targetSyllable]).jong
    const trigger = decompose(c.word[c.evidence.triggerSyllable]).cho
    expect(target).toBe(c.evidence.targetJamo)
    expect(trigger).toBe(c.evidence.triggerJamo)
    expect(TARGETS).toContain(target)
    expect(TRIGGERS).toContain(trigger)
    expect(MAP[target]).toBe(c.predict.answerJamo)
    expect(SURFACES).toContain(c.predict.answerJamo)
    expect(c.change).toBe(`${target} → ${MAP[target]}`)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 예측 조립이 표면형과 일치', (_id, c) => {
    checkPredict(c.word, c.answer, c.predict)
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 전이쌍 2개도 순수 비음화·조립 일치', (_id, c) => {
    expect(c.transferWords).toHaveLength(2)
    for (const t of c.transferWords) {
      checkPredict(t.word, t.answer, t.predict)
      const tgt = decompose(t.word[t.predict.editSyllable]).jong
      const trg = decompose(t.word[t.predict.editSyllable + 1]).cho
      expect(TARGETS).toContain(tgt)
      expect(TRIGGERS).toContain(trg)
      expect(MAP[tgt]).toBe(t.predict.answerJamo)
    }
  })

  it.each(list.map(c => [c.id, c] as const))('%s: 4지선다 구성', (_id, c) => {
    expect(c.choices).toHaveLength(4)
    expect(new Set(c.choices).size).toBe(4)
    expect(c.choices).toContain(c.word)
    expect(c.choices).toContain(c.answer)
  })

  it('전이 단어가 본 사건 단어와 겹치지 않음 (전이=처음 보는 단어 보장)', () => {
    const mains = new Set(list.map(c => c.word))
    for (const c of list) for (const t of c.transferWords) expect(mains.has(t.word)).toBe(false)
  })
})
```

- [ ] **Step 3: 실패 확인** — Run: `npx vitest run src/data/integrity.test.ts` → Expected: FAIL (json 없음)

- [ ] **Step 4: 사건 데이터 10건 작성**

`game/src/data/nasalization.json` — **아래 표의 값 그대로** 10건 배열 생성. 공통 필드: `ruleId:"nasalization"`, `ruleName:"비음화"`, `clause:"표준 발음법 제18항"`, `formula:"ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ"`.

| # | id | word | answer | 받침(위치) | 원인(위치) | change | choices | 전이1 | 전이2 |
|---|----|------|--------|-----------|-----------|--------|---------|-------|-------|
| 1 | nas-001 | 국물 | 궁물 | ㄱ(0) | ㅁ(1) | ㄱ → ㅇ | 국물·궁물·군물·굼물 | 먹물→멍물 | 죽는→중는 |
| 2 | nas-002 | 먹는 | 멍는 | ㄱ(0) | ㄴ(1) | ㄱ → ㅇ | 먹는·멍는·먼는·멈는 | 썩는→썽는 | 막내→망내 |
| 3 | nas-003 | 닫는 | 단는 | ㄷ(0) | ㄴ(1) | ㄷ → ㄴ | 닫는·단는·당는·담는 | 묻는→문는 | 걷는→건는 |
| 4 | nas-004 | 잡는 | 잠는 | ㅂ(0) | ㄴ(1) | ㅂ → ㅁ | 잡는·잠는·잔는·장는 | 입는→임는 | 접는→점는 |
| 5 | nas-005 | 밥물 | 밤물 | ㅂ(0) | ㅁ(1) | ㅂ → ㅁ | 밥물·밤물·방물·반물 | 집념→짐념 | 밥만→밤만 |
| 6 | nas-006 | 국민 | 궁민 | ㄱ(0) | ㅁ(1) | ㄱ → ㅇ | 국민·궁민·군민·굼민 | 학년→항년 | 목마→몽마 |
| 7 | nas-007 | 믿는 | 민는 | ㄷ(0) | ㄴ(1) | ㄷ → ㄴ | 믿는·민는·밍는·밈는 | 받는→반는 | 얻는→언는 |
| 8 | nas-008 | 작년 | 장년 | ㄱ(0) | ㄴ(1) | ㄱ → ㅇ | 작년·장년·잔년·잠년 | 속눈썹→송눈썹 | 막노동→망노동 |
| 9 | nas-009 | 업무 | 엄무 | ㅂ(0) | ㅁ(1) | ㅂ → ㅁ | 업무·엄무·엉무·언무 | 입문→임문 | 접목→점목 |
| 10 | nas-010 | 십만 | 심만 | ㅂ(0) | ㅁ(1) | ㅂ → ㅁ | 십만·심만·싱만·신만 | 합니다→함니다 | 갑니다→감니다 |

첫 건의 완전한 형태 (나머지 9건도 동일 구조로):
```json
{
  "id": "nas-001",
  "word": "국물",
  "answer": "궁물",
  "display": "[궁물]",
  "ruleId": "nasalization",
  "ruleName": "비음화",
  "clause": "표준 발음법 제18항",
  "formula": "ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ",
  "evidence": { "targetSyllable": 0, "targetJamo": "ㄱ", "triggerSyllable": 1, "triggerJamo": "ㅁ" },
  "deduce": { "question": "비음 ㅁ 앞에서, 받침 ㄱ은 무슨 소리로 변할까요?", "answerJamo": "ㅇ" },
  "change": "ㄱ → ㅇ",
  "reason": "비음 ㅁ의 영향을 받아 앞의 ㄱ도 비음 ㅇ으로 변했다.",
  "predict": { "syllables": ["국", "물"], "editSyllable": 0, "answerJamo": "ㅇ" },
  "transferWords": [
    { "word": "먹물", "answer": "멍물", "predict": { "syllables": ["먹", "물"], "editSyllable": 0, "answerJamo": "ㅇ" } },
    { "word": "죽는", "answer": "중는", "predict": { "syllables": ["죽", "는"], "editSyllable": 0, "answerJamo": "ㅇ" } }
  ],
  "choices": ["국물", "궁물", "군물", "굼물"],
  "hint": "콧소리(ㄴ·ㅁ) 앞에서는 앞의 소리도 콧소리로 변할 수 있어요."
}
```
주의: `deduce.question`은 각 건의 받침·원인 자모로 치환 ("비음 ㄴ 앞에서, 받침 ㅂ은…"). `reason`도 동일 패턴. 전이어 중 3음절(속눈썹·막노동·합니다·갑니다)의 `editSyllable`은 항상 **변동 받침이 있는 음절 인덱스**(속눈썹=0, 막노동=0, 합니다=0, 갑니다=0).

- [ ] **Step 5: 통과 확인** — Run: `npx vitest run src/data/integrity.test.ts` → Expected: PASS 전체. **실패한 단어가 있으면 데이터를 고치지 말고 먼저 표준발음을 재확인**(국립국어원 표준국어대사전)한 뒤 수정.

- [ ] **Step 6: 대사 템플릿**

`game/src/data/scenes.ts` — **조사(助詞)는 받침 유무에 따라 `josa()`로 선택**(국물**이**라는/업무라는, 먹물**은**요/막내는요):
```ts
import { decompose } from '../lib/hangul'
import type { CaseData, SceneLine, Sprite } from './types'
import { SPEAKER } from './types'

export type Phase5 = 'intro' | 'inspect' | 'deduce' | 'transfer' | 'verdict'

const L = (line: string, sprite: Sprite): SceneLine => ({ speaker: SPEAKER, line, sprite })

/** 마지막 글자의 받침 유무로 조사를 고른다: josa('국물','이라는','라는') → '이라는' */
export function josa(word: string, withJong: string, withoutJong: string): string {
  try {
    return decompose(word[word.length - 1]).jong ? withJong : withoutJong
  } catch {
    return withJong // 비완성형 글자는 데이터에 없음 — 안전 기본값
  }
}

export function defaultScenes(c: CaseData, transferWord: string): Record<Phase5, SceneLine[]> {
  const tgt = c.evidence.targetJamo
  const trg = c.evidence.triggerJamo
  return {
    intro: [
      L(`탐정님, 신고가 들어왔어요. '${c.word}'${josa(c.word, '이라는', '라는')} 단어인데… 소리가 글자와 다르대요.`, 'idle'),
      L(`단어를 눌러서 수상한 부분을 찾아볼까요?`, 'thinking'),
    ],
    inspect: [
      L(`받침 ${tgt} 바로 뒤에… 비음 ${trg}이 있네요. 수상한데요?`, 'thinking'),
      L(`그럼 이 단어, 실제로는 어떻게 소리 날까요? 받침을 직접 맞춰 보세요.`, 'idle'),
    ],
    deduce: [
      L(`맞아요! 그럼 정리해 보죠. ${c.deduce.question}`, 'thinking'),
    ],
    transfer: [
      L(`규칙이 정말 맞다면, 처음 보는 단어도 설명돼야겠죠? '${transferWord}'${josa(transferWord, '은요', '는요')}?`, 'thinking'),
    ],
    verdict: [
      L(`사건 종결! 범인은 ${c.ruleName}${josa(c.ruleName, '이었어요', '였어요')}. (${c.clause})`, 'smile'),
    ],
  }
}
```
참고: 자모 이름(기역·니은·미음…)은 전부 받침으로 끝나므로 inspect의 `${trg}이`는 항상 어법에 맞다. `scenes.test.ts`로 조사 일치를 고정한다:
```ts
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
  it("국물 intro → '국물'이라는", () =>
    expect(defaultScenes(국물, '먹물').intro[0].line).toContain("'국물'이라는"))
  it("업무 intro → '업무'라는", () =>
    expect(defaultScenes(업무, '입문').intro[0].line).toContain("'업무'라는"))
  it("받침 전이어 → '먹물'은요?", () =>
    expect(defaultScenes(국물, '먹물').transfer[0].line).toContain("'먹물'은요?"))
  it("모음 끝 전이어 → '막내'는요?", () =>
    expect(defaultScenes(국물, '막내').transfer[0].line).toContain("'막내'는요?"))
  it('verdict → 비음화였어요', () =>
    expect(defaultScenes(국물, '먹물').verdict[0].line).toContain('비음화였어요'))
})

/** 오답 시 끼어드는 리액션 대사 */
export const REACTIONS = {
  wrongPredict: L('음… 그건 아닌 것 같아요. 단서를 다시 볼까요? 힌트가 필요하면 "용의자 좁히기"를 눌러요.', 'frown'),
  wrongDeduce: L('아까 찾은 단서를 떠올려 봐요. 콧소리 앞에서는 어떻게 됐죠?', 'frown'),
  wrongTransfer: L('아쉬워요… 수법을 아직 완전히 익히지 못했네요. 이 사건은 미제로 남겨 둘게요.', 'frown'),
  transferOk: L('역시! 같은 범인의 소행이 맞았어요.', 'smile'),
} as const
```

- [ ] **Step 7: 커밋** — `git add game/src/data && git commit -m "feat: 사건 데이터 10건 + 무결성 테스트 + 대사 템플릿"`

---

### Task 3: 진행도 순수 함수 + zustand 스토어

**Files:**
- Create: `game/src/store/helpers.ts`, `game/src/store/progress.ts`
- Test: `game/src/store/helpers.test.ts`

**Interfaces:**
- Produces:
  - `masteryPercent(s: { transferAttempts: number; transferCorrect: number }): number` (시도 0이면 0, 반올림 정수)
  - `nextStreak(prev: { lastDay: string; count: number } | null, today: string): { lastDay: string; count: number }` (today 'YYYY-MM-DD'; 같은 날=유지, 어제=+1, 그 외=1)
  - `earnedBadges(f: { usedChoices: boolean; deduceFirstTry: boolean; transferFirstTry: boolean }): { predict: boolean; deduce: boolean; transfer: boolean }`
  - zustand 스토어 `useProgress`: `{ solved: Record<string, { badges: number; at: string }>, rule: { transferAttempts: number; transferCorrect: number }, streak: { lastDay: string; count: number } | null, recordCase(id, badges, transferOutcome: { attempts: number; correct: number }, today: string): void }` — `persist(..., { name: 'pd-progress-v1' })`

- [ ] **Step 1: 실패하는 테스트 작성**

`game/src/store/helpers.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { masteryPercent, nextStreak, earnedBadges } from './helpers'

describe('masteryPercent', () => {
  it('시도 없으면 0', () => expect(masteryPercent({ transferAttempts: 0, transferCorrect: 0 })).toBe(0))
  it('3/4 → 75', () => expect(masteryPercent({ transferAttempts: 4, transferCorrect: 3 })).toBe(75))
})

describe('nextStreak', () => {
  it('첫 수사 → 1', () => expect(nextStreak(null, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 1 }))
  it('같은 날 → 유지', () =>
    expect(nextStreak({ lastDay: '2026-07-11', count: 3 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 3 }))
  it('어제 → +1', () =>
    expect(nextStreak({ lastDay: '2026-07-10', count: 3 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 4 }))
  it('끊김 → 1로 리셋', () =>
    expect(nextStreak({ lastDay: '2026-07-01', count: 9 }, '2026-07-11')).toEqual({ lastDay: '2026-07-11', count: 1 }))
})

describe('earnedBadges', () => {
  it('힌트 없이 전부 첫 시도 → 3배지', () =>
    expect(earnedBadges({ usedChoices: false, deduceFirstTry: true, transferFirstTry: true }))
      .toEqual({ predict: true, deduce: true, transfer: true }))
  it('용의자 좁히기 사용 → 예측 배지 상실', () =>
    expect(earnedBadges({ usedChoices: true, deduceFirstTry: true, transferFirstTry: true }).predict).toBe(false))
})
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/store/helpers.test.ts` → Expected: FAIL

- [ ] **Step 3: 구현**

`game/src/store/helpers.ts`:
```ts
export function masteryPercent(s: { transferAttempts: number; transferCorrect: number }): number {
  if (s.transferAttempts === 0) return 0
  return Math.round((s.transferCorrect / s.transferAttempts) * 100)
}

export function nextStreak(
  prev: { lastDay: string; count: number } | null,
  today: string,
): { lastDay: string; count: number } {
  if (!prev) return { lastDay: today, count: 1 }
  if (prev.lastDay === today) return prev
  const y = new Date(today + 'T00:00:00Z')
  y.setUTCDate(y.getUTCDate() - 1)
  const yesterday = y.toISOString().slice(0, 10)
  return { lastDay: today, count: prev.lastDay === yesterday ? prev.count + 1 : 1 }
}

export function earnedBadges(f: { usedChoices: boolean; deduceFirstTry: boolean; transferFirstTry: boolean }) {
  return { predict: !f.usedChoices, deduce: f.deduceFirstTry, transfer: f.transferFirstTry }
}
```

`game/src/store/progress.ts`:
```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nextStreak } from './helpers'

interface ProgressState {
  solved: Record<string, { badges: number; at: string }>
  rule: { transferAttempts: number; transferCorrect: number }
  streak: { lastDay: string; count: number } | null
  recordCase(id: string, badges: number, transfer: { attempts: number; correct: number }, today: string): void
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      solved: {},
      rule: { transferAttempts: 0, transferCorrect: 0 },
      streak: null,
      recordCase: (id, badges, transfer, today) =>
        set((s) => ({
          solved: { ...s.solved, [id]: { badges, at: today } },
          rule: {
            transferAttempts: s.rule.transferAttempts + transfer.attempts,
            transferCorrect: s.rule.transferCorrect + transfer.correct,
          },
          streak: nextStreak(s.streak, today),
        })),
    }),
    { name: 'pd-progress-v1' },
  ),
)
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/store` → Expected: PASS 전체
- [ ] **Step 5: 커밋** — `git add game/src/store && git commit -m "feat: 숙련도/연속일수/배지 계산 + 진행도 스토어"`

---

### Task 4: 5국면 상태머신 reducer

**Files:**
- Create: `game/src/store/caseFlow.ts`
- Test: `game/src/store/caseFlow.test.ts`

**Interfaces:**
- Consumes: `CaseData` (Task 2)
- Produces (CasePlay가 사용):
  - `type Phase = 'intro'|'inspect'|'predict'|'deduce'|'transfer'|'verdict'`
  - `interface FlowState { phase: Phase; found: { target: boolean; trigger: boolean }; predictWrong: number; usedChoices: boolean; deduceWrong: number; transferWrong: number; transferDone: boolean; reaction: 'wrongPredict'|'wrongDeduce'|'wrongTransfer'|'transferOk'|null }`
  - `initialFlow(): FlowState`
  - `flowReducer(s: FlowState, a: FlowAction, c: CaseData): FlowState`
  - `type FlowAction = { type:'DIALOGUE_DONE' } | { type:'TAP_JAMO'; syllable:number; role:'cho'|'jong'; jamo:string } | { type:'PREDICT_PICK'; jamo:string } | { type:'OPEN_CHOICES' } | { type:'CHOICE_PICK'; word:string } | { type:'DEDUCE_PICK'; jamo:string } | { type:'TRANSFER_PICK'; jamo:string }`

규칙(기획서 §4): intro 대사 끝→inspect. inspect에서 target·trigger 둘 다 찾으면(순서 무관) → 대사 후 predict. predict 정답(받침=answerJamo) → deduce. `OPEN_CHOICES`는 predict에서만, `usedChoices=true`. `CHOICE_PICK` 정답 → deduce (오답은 predictWrong+1). deduce 정답 → transfer. transfer 정답 → verdict(`transferDone=true`, reaction `transferOk`), 오답 → verdict(`transferDone=false`, reaction `wrongTransfer`) — **전이는 1회 판정**(첫 픽으로 배지·숙련도 기록, 오답이어도 판결로 진행하되 '미제' 표시).

- [ ] **Step 1: 실패하는 테스트 작성**

`game/src/store/caseFlow.test.ts`:
```ts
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
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/store/caseFlow.test.ts` → Expected: FAIL

- [ ] **Step 3: 구현**

`game/src/store/caseFlow.ts`:
```ts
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
  | { type: 'TAP_JAMO'; syllable: number; role: 'cho' | 'jong'; jamo: string }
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
      const isTarget = a.syllable === e.targetSyllable && a.role === 'jong' && a.jamo === e.targetJamo
      const isTrigger = a.syllable === e.triggerSyllable && a.role === 'cho' && a.jamo === e.triggerJamo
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
  }
}
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/store/caseFlow.test.ts` → Expected: PASS 5/5
- [ ] **Step 5: 커밋** — `git add game/src/store && git commit -m "feat: 5국면 수사 상태머신"`

---

### Task 5: 타자기 대화창 + 스프라이트 스테이지

**Files:**
- Create: `game/src/components/DialogueBox.tsx`, `game/src/components/SpriteStage.tsx`, `game/src/lib/useTypewriter.ts`
- Test: `game/src/lib/useTypewriter.test.ts`

**Interfaces:**
- Consumes: `SceneLine`, `Sprite` (Task 2)
- Produces:
  - `useTypewriter(text: string, cps?: number): { shown: string; done: boolean; skip(): void }`
  - `<DialogueBox lines={SceneLine[]} onAllDone={() => void} onSpriteChange={(s: Sprite) => void} />` — 클릭: 타이핑 중이면 스킵, 끝났으면 다음 줄, 마지막 줄이면 `onAllDone`. `lines` 배열 참조가 바뀌면 처음부터.
  - `<SpriteStage sprite={Sprite}>{children}</SpriteStage>` — 배경(`/bg/alley.png`, 로드 실패 시 navy 그라디언트) + 우측 하단 스프라이트(`/sprites/sori_${sprite}.png`, 전환 시 0.15s 페이드) + 좌측 `children`(문제 영역).

- [ ] **Step 1: useTypewriter 실패 테스트**

`game/src/lib/useTypewriter.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTypewriter } from './useTypewriter'

describe('useTypewriter', () => {
  it('시간이 지나며 글자가 차오르고 done이 된다', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTypewriter('국물 사건', 10)) // 10cps=100ms/자
    expect(result.current.shown).toBe('')
    act(() => vi.advanceTimersByTime(250))
    expect(result.current.shown.length).toBeGreaterThanOrEqual(2)
    expect(result.current.done).toBe(false)
    act(() => vi.advanceTimersByTime(2000))
    expect(result.current.shown).toBe('국물 사건')
    expect(result.current.done).toBe(true)
    vi.useRealTimers()
  })
  it('skip()이 즉시 완성한다', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useTypewriter('탐정님', 10))
    act(() => result.current.skip())
    expect(result.current.shown).toBe('탐정님')
    expect(result.current.done).toBe(true)
    vi.useRealTimers()
  })
})
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/lib/useTypewriter.test.ts` → Expected: FAIL

- [ ] **Step 3: 구현**

`game/src/lib/useTypewriter.ts`:
```ts
import { useEffect, useRef, useState } from 'react'

export function useTypewriter(text: string, cps = 30) {
  const [count, setCount] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    setCount(0)
    timer.current = setInterval(() => {
      setCount((n) => {
        if (n + 1 >= text.length && timer.current) clearInterval(timer.current)
        return Math.min(n + 1, text.length)
      })
    }, 1000 / cps)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [text, cps])

  return {
    shown: text.slice(0, count),
    done: count >= text.length,
    skip() {
      if (timer.current) clearInterval(timer.current)
      setCount(text.length)
    },
  }
}
```

`game/src/components/DialogueBox.tsx` — **리셋은 부모가 `key`로 리마운트해서 처리**(같은 lines를 다시 틀고 싶으면 key를 바꾼다):
```tsx
import { useEffect, useState } from 'react'
import type { SceneLine, Sprite } from '../data/types'
import { useTypewriter } from '../lib/useTypewriter'

interface Props {
  lines: SceneLine[]
  onAllDone: () => void
  onSpriteChange: (s: Sprite) => void
}

export function DialogueBox({ lines, onAllDone, onSpriteChange }: Props) {
  const [idx, setIdx] = useState(0)
  const line = lines[Math.min(idx, lines.length - 1)]
  const tw = useTypewriter(line.line)

  // 스프라이트는 현재 줄에 맞춤 — 렌더 중 부모 setState 금지, effect에서만
  useEffect(() => { onSpriteChange(line.sprite) }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  function advance() {
    if (!tw.done) return tw.skip()
    if (idx + 1 < lines.length) setIdx(idx + 1)
    else onAllDone()
  }

  return (
    <button
      onClick={advance}
      className="block w-full rounded-xl border-2 border-mustard/60 bg-navy/85 p-4 text-left text-ivory backdrop-blur"
      aria-label="대사 진행"
    >
      <div className="mb-1 text-sm font-bold text-mustard">{line.speaker}</div>
      <p className="min-h-12 leading-relaxed">{tw.shown}<span className="animate-pulse">▎</span></p>
      <div className="mt-1 text-right text-xs text-ivory/50">{tw.done ? '▼ 클릭해서 계속' : ''}</div>
    </button>
  )
}
```

`game/src/components/SpriteStage.tsx`:
```tsx
import type { ReactNode } from 'react'
import type { Sprite } from '../data/types'

export function SpriteStage({ sprite, children }: { sprite: Sprite; children: ReactNode }) {
  return (
    <div
      className="relative min-h-dvh overflow-hidden bg-navy bg-cover bg-center"
      style={{ backgroundImage: "linear-gradient(rgba(22,35,63,.72), rgba(22,35,63,.9)), url('/bg/alley.png')" }}
    >
      <img
        key={sprite}
        src={`/sprites/sori_${sprite}.png`}
        alt={`소리 (${sprite})`}
        className="pointer-events-none absolute bottom-0 right-0 h-[85dvh] max-w-none object-contain drop-shadow-2xl animate-[fadein_.15s_ease-out]"
      />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-between p-4 md:pr-[38%]">
        {children}
      </div>
    </div>
  )
}
```
`index.css`에 keyframes 추가:
```css
@keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/lib` → Expected: PASS. `npm run build` → Expected: 타입 에러 0.
- [ ] **Step 5: 커밋** — `git add game/src && git commit -m "feat: 타자기 대화창 + VN 스프라이트 스테이지"`

---

### Task 6: 조사(WordInspect) — 단서 터치

**Files:**
- Create: `game/src/components/WordInspect.tsx`
- Test: `game/src/components/WordInspect.test.tsx`

**Interfaces:**
- Consumes: `decompose` (Task 1), `CaseData['evidence']`
- Produces: `<WordInspect word={string} found={{target:boolean;trigger:boolean}} evidence={CaseData['evidence']} onTap={(syllable:number, role:'cho'|'jong', jamo:string)=>void} />`
  - 각 음절을 크게 표시, 그 아래 자모 칩(초성·중성·종성). 중성 칩은 비활성(음운 변동 대상 아님 — Phase 0).
  - 찾은 단서 칩은 `data-found="true"` + casered 강조. 두 단서를 다 찾으면 두 칩을 잇는 "빨간 실"(absolute 배치된 border-t 라인) 표시.

- [ ] **Step 1: 실패하는 컴포넌트 테스트**

`game/src/components/WordInspect.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WordInspect } from './WordInspect'

const evidence = { targetSyllable: 0, targetJamo: 'ㄱ', triggerSyllable: 1, triggerJamo: 'ㅁ' }

describe('WordInspect', () => {
  it('음절과 자모 칩을 렌더링한다', () => {
    render(<WordInspect word="국물" found={{ target: false, trigger: false }} evidence={evidence} onTap={() => {}} />)
    expect(screen.getByText('국')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '국 받침 ㄱ' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '물 첫소리 ㅁ' })).toBeInTheDocument()
  })
  it('받침 칩 탭 → onTap(0, jong, ㄱ)', async () => {
    const onTap = vi.fn()
    render(<WordInspect word="국물" found={{ target: false, trigger: false }} evidence={evidence} onTap={onTap} />)
    await userEvent.click(screen.getByRole('button', { name: '국 받침 ㄱ' }))
    expect(onTap).toHaveBeenCalledWith(0, 'jong', 'ㄱ')
  })
  it('찾은 단서는 data-found 표시', () => {
    render(<WordInspect word="국물" found={{ target: true, trigger: false }} evidence={evidence} onTap={() => {}} />)
    expect(screen.getByRole('button', { name: '국 받침 ㄱ' })).toHaveAttribute('data-found', 'true')
  })
})
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/WordInspect.test.tsx` → Expected: FAIL

- [ ] **Step 3: 구현**

`game/src/components/WordInspect.tsx`:
```tsx
import { decompose } from '../lib/hangul'
import type { CaseData } from '../data/types'

interface Props {
  word: string
  found: { target: boolean; trigger: boolean }
  evidence: CaseData['evidence']
  onTap: (syllable: number, role: 'cho' | 'jong', jamo: string) => void
}

export function WordInspect({ word, found, evidence, onTap }: Props) {
  const syllables = [...word]
  const bothFound = found.target && found.trigger
  return (
    <div className="relative rounded-xl bg-ivory p-6 text-navy shadow-lg">
      <div className="mb-1 text-xs font-bold tracking-widest text-casered">사건 현장</div>
      <div className="flex justify-center gap-6">
        {syllables.map((syl, i) => {
          const { cho, jung, jong } = decompose(syl)
          const chips: Array<{ role: 'cho' | 'jong'; jamo: string; label: string } | null> = [
            { role: 'cho', jamo: cho, label: `${syl} 첫소리 ${cho}` },
            null, // 중성은 버튼 아님
            jong ? { role: 'jong', jamo: jong, label: `${syl} 받침 ${jong}` } : null,
          ]
          return (
            <div key={i} className="text-center">
              <div className="text-6xl font-black">{syl}</div>
              <div className="mt-2 flex justify-center gap-1">
                {chips.map((chip, k) =>
                  chip ? (
                    <button
                      key={k}
                      aria-label={chip.label}
                      data-found={String(
                        (chip.role === 'jong' && i === evidence.targetSyllable && chip.jamo === evidence.targetJamo && found.target) ||
                        (chip.role === 'cho' && i === evidence.triggerSyllable && chip.jamo === evidence.triggerJamo && found.trigger),
                      )}
                      onClick={() => onTap(i, chip.role, chip.jamo)}
                      className="rounded-md border-2 border-navy/30 px-2 py-1 text-lg font-bold data-[found=true]:border-casered data-[found=true]:bg-casered data-[found=true]:text-ivory"
                    >
                      {chip.jamo}
                    </button>
                  ) : (
                    <span key={k} className="px-2 py-1 text-lg text-navy/30">{jung}</span>
                  ),
                )}
              </div>
            </div>
          )
        })}
      </div>
      {bothFound && (
        <div className="mt-4 border-t-2 border-dashed border-casered pt-2 text-center text-sm font-bold text-casered">
          🔍 결정적 단서 — 받침 {evidence.targetJamo} 뒤에 비음 {evidence.triggerJamo}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/components/WordInspect.test.tsx` → Expected: PASS 3/3
- [ ] **Step 5: 커밋** — `git add game/src/components && git commit -m "feat: 현장 조사 — 자모 단서 터치"`

---

### Task 7: 예측 조립(PredictBuilder) + 자모 팔레트 + 용의자 좁히기

**Files:**
- Create: `game/src/components/JamoPalette.tsx`, `game/src/components/PredictBuilder.tsx`, `game/src/components/ChoiceModal.tsx`
- Test: `game/src/components/PredictBuilder.test.tsx`

**Interfaces:**
- Consumes: `PredictSpec`, `JAMO_PALETTE`, `replaceJong`
- Produces:
  - `<JamoPalette onPick={(jamo:string)=>void} disabled?={boolean} />` — 8버튼, aria-label `자모 ${j}`
  - `<PredictBuilder spec={PredictSpec} lastWrong={number} onPick={(jamo)=>void} onOpenChoices?={()=>void} />` — 편집 음절의 받침 자리를 `?`로 비운 표면형 미리보기(`replaceJong` 사용 불가 시 원형+`?` 표기), 팔레트, `onOpenChoices` 있으면 "🔎 용의자 좁히기(예측 배지 포기)" 버튼. **전이 국면에서는 `onOpenChoices`를 넘기지 않는다.**
  - `<ChoiceModal choices={string[]} onPick={(word:string)=>void} onClose={()=>void} />` — 4버튼 모달

- [ ] **Step 1: 실패하는 테스트**

`game/src/components/PredictBuilder.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PredictBuilder } from './PredictBuilder'

const spec = { syllables: ['국', '물'], editSyllable: 0, answerJamo: 'ㅇ' }

describe('PredictBuilder', () => {
  it('편집 음절 받침이 ?로 비워진 미리보기', () => {
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={() => {}} />)
    expect(screen.getByTestId('predict-preview')).toHaveTextContent('구?물')
  })
  it('팔레트 픽 → onPick', async () => {
    const onPick = vi.fn()
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={onPick} />)
    await userEvent.click(screen.getByRole('button', { name: '자모 ㅇ' }))
    expect(onPick).toHaveBeenCalledWith('ㅇ')
  })
  it('onOpenChoices 없으면(전이) 좁히기 버튼 미표시', () => {
    render(<PredictBuilder spec={spec} lastWrong={0} onPick={() => {}} />)
    expect(screen.queryByText(/용의자 좁히기/)).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/PredictBuilder.test.tsx` → Expected: FAIL

- [ ] **Step 3: 구현**

`game/src/components/JamoPalette.tsx`:
```tsx
import { JAMO_PALETTE } from '../data/types'

export function JamoPalette({ onPick, disabled }: { onPick: (j: string) => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {JAMO_PALETTE.map((j) => (
        <button
          key={j}
          aria-label={`자모 ${j}`}
          disabled={disabled}
          onClick={() => onPick(j)}
          className="rounded-lg bg-ivory py-2 text-xl font-black text-navy shadow hover:bg-mustard active:scale-95 disabled:opacity-40"
        >
          {j}
        </button>
      ))}
    </div>
  )
}
```

`game/src/components/PredictBuilder.tsx`:
```tsx
import { decompose, compose } from '../lib/hangul'
import type { PredictSpec } from '../data/types'
import { JamoPalette } from './JamoPalette'

interface Props {
  spec: PredictSpec
  lastWrong: number
  onPick: (jamo: string) => void
  onOpenChoices?: () => void
}

/** 편집 음절의 받침을 뺀 몸통 + '?' 표기: 국 → 구? */
function preview(spec: PredictSpec): string {
  return spec.syllables
    .map((s, i) => {
      if (i !== spec.editSyllable) return s
      const { cho, jung } = decompose(s)
      return compose(cho, jung, '') + '?'
    })
    .join('')
}

export function PredictBuilder({ spec, lastWrong, onPick, onOpenChoices }: Props) {
  return (
    <div className="rounded-xl bg-navy/70 p-4 text-ivory backdrop-blur">
      <div className="mb-1 text-xs font-bold tracking-widest text-mustard">발음 추리 — 받침을 조립하라</div>
      <div data-testid="predict-preview" className="mb-3 text-center text-5xl font-black tracking-wider">
        {preview(spec)}
      </div>
      {lastWrong > 0 && <div className="mb-2 text-center text-sm text-casered">그 받침이 아닌 것 같아요. ({lastWrong}회 오답)</div>}
      <JamoPalette onPick={onPick} />
      {onOpenChoices && (
        <button onClick={onOpenChoices} className="mt-3 w-full rounded-lg border border-mustard/50 py-1.5 text-sm text-mustard">
          🔎 용의자 좁히기 — 4지선다 보기 (예측 배지 포기)
        </button>
      )}
    </div>
  )
}
```

`game/src/components/ChoiceModal.tsx`:
```tsx
export function ChoiceModal({ choices, onPick, onClose }: {
  choices: string[]; onPick: (w: string) => void; onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-label="용의자 좁히기">
      <div className="w-full max-w-sm rounded-xl bg-ivory p-5 text-navy">
        <div className="mb-3 text-center font-bold">이 중 진짜 발음은?</div>
        <div className="grid grid-cols-2 gap-2">
          {choices.map((w) => (
            <button key={w} onClick={() => onPick(w)} className="rounded-lg border-2 border-navy/20 py-3 text-xl font-bold hover:border-mustard">
              [{w}]
            </button>
          ))}
        </div>
        <button onClick={onClose} className="mt-3 w-full text-sm text-navy/60">닫기</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 통과 확인** — Run: `npx vitest run src/components/PredictBuilder.test.tsx` → Expected: PASS 3/3
- [ ] **Step 5: 커밋** — `git add game/src/components && git commit -m "feat: 발음 조립 + 자모 팔레트 + 용의자 좁히기"`

---

### Task 8: 도출·판결 컴포넌트 + 효과음

**Files:**
- Create: `game/src/components/DeducePanel.tsx`, `game/src/components/VerdictCard.tsx`, `game/src/lib/audio.ts`

**Interfaces:**
- Consumes: `JamoPalette`(Task 7), `CaseData`, `earnedBadges` 결과
- Produces:
  - `<DeducePanel question={string} lastWrong={number} onPick={(jamo)=>void} />` — 질문 텍스트 + `JamoPalette`
  - `<VerdictCard c={CaseData} badges={{predict:boolean;deduce:boolean;transfer:boolean}} transferDone={boolean} onNext={()=>void} />` — 판결문(표준 발음/범인/변화/이유), `formula` 암기 스탬프(테두리 도장 스타일), 배지 3칸(획득=⭐, 미획득=☆), transferDone=false면 "⚠ 미제 사건 — 전이 실패" 표기, "다음 사건" 버튼
  - `audio.ts`: `blip()`(정답, 삼각파 880Hz 0.08s), `buzz()`(오답, 사각파 180Hz 0.15s), `stamp()`(판결, 사인파 120Hz 0.2s) — 각각 try/catch로 감싸 실패해도 무해

- [ ] **Step 1: 구현** (판정 로직이 없는 표시 컴포넌트 — 컴포넌트 테스트는 생략하고 빌드+브라우저 검증으로 커버)

`game/src/lib/audio.ts`:
```ts
let ctx: AudioContext | null = null

function play(type: OscillatorType, freq: number, dur: number) {
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + dur)
  } catch { /* 소리 실패는 무시 */ }
}

export const blip = () => play('triangle', 880, 0.08)
export const buzz = () => play('square', 180, 0.15)
export const stamp = () => play('sine', 120, 0.2)
```

`game/src/components/DeducePanel.tsx`:
```tsx
import { JamoPalette } from './JamoPalette'

export function DeducePanel({ question, lastWrong, onPick }: {
  question: string; lastWrong: number; onPick: (j: string) => void
}) {
  return (
    <div className="rounded-xl bg-navy/70 p-4 text-ivory backdrop-blur">
      <div className="mb-1 text-xs font-bold tracking-widest text-mustard">범인의 수법 — 규칙 도출</div>
      <p className="mb-3 text-center text-lg font-bold">{question}</p>
      {lastWrong > 0 && <div className="mb-2 text-center text-sm text-casered">단서를 다시 떠올려 봐요.</div>}
      <JamoPalette onPick={onPick} />
    </div>
  )
}
```

`game/src/components/VerdictCard.tsx`:
```tsx
import type { CaseData } from '../data/types'

interface Props {
  c: CaseData
  badges: { predict: boolean; deduce: boolean; transfer: boolean }
  transferDone: boolean
  onNext: () => void
}

export function VerdictCard({ c, badges, transferDone, onNext }: Props) {
  const badge = (on: boolean, label: string) => (
    <div className={`rounded-lg border-2 px-2 py-1 text-center text-sm font-bold ${on ? 'border-mustard bg-mustard/20 text-mustard' : 'border-ivory/20 text-ivory/40'}`}>
      {on ? '⭐' : '☆'} {label}
    </div>
  )
  return (
    <div className="rounded-xl bg-ivory p-5 text-navy shadow-2xl">
      <div className="mb-2 text-center text-xs font-black tracking-[0.3em] text-casered">사 건 판 결</div>
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between"><dt className="font-bold">표준 발음</dt><dd className="text-lg font-black">{c.display}</dd></div>
        <div className="flex justify-between"><dt className="font-bold">범인</dt><dd>{c.ruleName} <span className="text-navy/50">({c.clause})</span></dd></div>
        <div className="flex justify-between"><dt className="font-bold">변화</dt><dd className="font-bold text-casered">{c.change}</dd></div>
        <div><dt className="font-bold">이유</dt><dd className="text-navy/80">{c.reason}</dd></div>
      </dl>
      <div className="my-3 rotate-[-2deg] rounded border-4 border-double border-casered p-2 text-center font-black text-casered">
        {c.formula}
      </div>
      {!transferDone && <div className="mb-2 rounded bg-casered/10 p-2 text-center text-sm font-bold text-casered">⚠ 미제 사건 — 새 단어 적용(전이)에 실패했어요. 재수사가 필요해요.</div>}
      <div className="mb-3 grid grid-cols-3 gap-2">
        {badge(badges.predict, '예측')}{badge(badges.deduce, '도출')}{badge(badges.transfer, '전이')}
      </div>
      <button onClick={onNext} className="w-full rounded-lg bg-navy py-2 font-bold text-ivory hover:bg-teal">
        수사 본부로
      </button>
    </div>
  )
}
```

- [ ] **Step 2: 빌드 확인** — Run: `npm run build` → Expected: 성공
- [ ] **Step 3: 커밋** — `git add game/src && git commit -m "feat: 도출 패널 + 판결 카드 + 효과음"`

---

### Task 9: CasePlay 오케스트레이션 + Home 화면 + App 배선

**Files:**
- Create: `game/src/screens/CasePlay.tsx`, `game/src/screens/Home.tsx`
- Modify: `game/src/App.tsx` (전체 교체), `game/src/main.tsx` (index.css import 확인)

**Interfaces:**
- Consumes: 지금까지의 전부. `flowReducer`/`initialFlow`(4), `defaultScenes`/`REACTIONS`(2), `useProgress`(3), 컴포넌트(5~8), `blip/buzz/stamp`(8), `earnedBadges`(3)
- Produces: 동작하는 앱 — Home(사건 10건 목록·숙련도·연속일수) ↔ CasePlay(5국면)

- [ ] **Step 1: CasePlay 구현**

`game/src/screens/CasePlay.tsx`:
```tsx
import { useMemo, useReducer, useState } from 'react'
import type { CaseData, Sprite } from '../data/types'
import { flowReducer, initialFlow, type FlowAction } from '../store/caseFlow'
import { defaultScenes, REACTIONS } from '../data/scenes'
import { useProgress } from '../store/progress'
import { earnedBadges } from '../store/helpers'
import { SpriteStage } from '../components/SpriteStage'
import { DialogueBox } from '../components/DialogueBox'
import { WordInspect } from '../components/WordInspect'
import { PredictBuilder } from '../components/PredictBuilder'
import { ChoiceModal } from '../components/ChoiceModal'
import { DeducePanel } from '../components/DeducePanel'
import { VerdictCard } from '../components/VerdictCard'
import { blip, buzz, stamp } from '../lib/audio'

export function CasePlay({ c, onExit }: { c: CaseData; onExit: () => void }) {
  const [s, rawDispatch] = useReducer((st: ReturnType<typeof initialFlow>, a: FlowAction) => flowReducer(st, a, c), undefined, initialFlow)
  const [sprite, setSprite] = useState<Sprite>('idle')
  const [showChoices, setShowChoices] = useState(false)
  const [recorded, setRecorded] = useState(false)
  const recordCase = useProgress((p) => p.recordCase)

  const transfer = c.transferWords[0]
  const scenes = useMemo(() => defaultScenes(c, transfer.word), [c, transfer.word])

  function dispatch(a: FlowAction) {
    const before = s.phase
    const after = flowReducer(s, a, c)
    // 효과음: 국면 전진=blip, 오답 리액션=buzz, 판결 도달=stamp
    if (after.phase === 'verdict' && before !== 'verdict') stamp()
    else if (after.phase !== before) blip()
    else if (after.reaction && after.reaction !== s.reaction) buzz()
    rawDispatch(a)
  }

  const badges = earnedBadges({
    usedChoices: s.usedChoices,
    deduceFirstTry: s.deduceWrong === 0,
    transferFirstTry: s.transferDone && s.transferWrong === 0,
  })

  // 판결 도달 시 1회 기록 — 렌더 중 side effect 금지, effect에서만
  useEffect(() => {
    if (s.phase !== 'verdict' || recorded) return
    setRecorded(true)
    const n = Number(badges.predict) + Number(badges.deduce) + Number(badges.transfer)
    recordCase(c.id, n, { attempts: 1, correct: s.transferDone ? 1 : 0 }, new Date().toISOString().slice(0, 10))
  }, [s.phase, recorded]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SpriteStage sprite={sprite}>
      <header className="flex items-center justify-between text-ivory/80">
        <button onClick={onExit} className="text-sm">← 수사 본부</button>
        <div className="font-mono text-xs tracking-widest">CASE {c.id.toUpperCase()}</div>
      </header>

      <main className="my-4 flex-1 space-y-4">
        {(s.phase === 'inspect' || s.phase === 'predict' || s.phase === 'deduce') && (
          <WordInspect word={c.word} found={s.found} evidence={c.evidence}
            onTap={(syllable, role, jamo) => dispatch({ type: 'TAP_JAMO', syllable, role, jamo })} />
        )}
        {s.phase === 'predict' && (
          <PredictBuilder spec={c.predict} lastWrong={s.predictWrong}
            onPick={(jamo) => dispatch({ type: 'PREDICT_PICK', jamo })}
            onOpenChoices={() => { dispatch({ type: 'OPEN_CHOICES' }); setShowChoices(true) }} />
        )}
        {s.phase === 'deduce' && (
          <DeducePanel question={c.deduce.question} lastWrong={s.deduceWrong}
            onPick={(jamo) => dispatch({ type: 'DEDUCE_PICK', jamo })} />
        )}
        {s.phase === 'transfer' && (
          <PredictBuilder spec={transfer.predict} lastWrong={0}
            onPick={(jamo) => dispatch({ type: 'TRANSFER_PICK', jamo })} />
        )}
        {s.phase === 'verdict' && (
          <VerdictCard c={c} badges={badges} transferDone={s.transferDone} onNext={onExit} />
        )}
      </main>

      {/* 대화창은 한 번에 정확히 1개: 리액션이 있으면 리액션, 없으면 국면 안내. key로 리마운트 리셋. */}
      <footer>
        {s.reaction && s.phase !== 'verdict' ? (
          <DialogueBox
            key={`r-${s.reaction}-${s.predictWrong + s.deduceWrong + s.transferWrong}`}
            lines={[REACTIONS[s.reaction]]} onSpriteChange={setSprite} onAllDone={() => {}} />
        ) : s.phase === 'intro' ? (
          <DialogueBox key="intro" lines={scenes.intro} onSpriteChange={setSprite}
            onAllDone={() => dispatch({ type: 'DIALOGUE_DONE' })} />
        ) : s.phase === 'predict' ? (
          <DialogueBox key="inspect" lines={scenes.inspect} onSpriteChange={setSprite} onAllDone={() => {}} />
        ) : s.phase === 'deduce' ? (
          <DialogueBox key="deduce" lines={scenes.deduce} onSpriteChange={setSprite} onAllDone={() => {}} />
        ) : s.phase === 'transfer' ? (
          <DialogueBox key="transfer" lines={scenes.transfer} onSpriteChange={setSprite} onAllDone={() => {}} />
        ) : null}
      </footer>

      {showChoices && (
        <ChoiceModal choices={c.choices}
          onPick={(word) => { setShowChoices(false); dispatch({ type: 'CHOICE_PICK', word }) }}
          onClose={() => setShowChoices(false)} />
      )}
    </SpriteStage>
  )
}
```
import 줄은 `import { useEffect, useMemo, useReducer, useState } from 'react'`로.

- [ ] **Step 2: Home + App**

`game/src/screens/Home.tsx`:
```tsx
import cases from '../data/nasalization.json'
import type { CaseData } from '../data/types'
import { useProgress } from '../store/progress'
import { masteryPercent } from '../store/helpers'

export function Home({ onSelect }: { onSelect: (c: CaseData) => void }) {
  const { solved, rule, streak } = useProgress()
  const list = cases as CaseData[]
  const pct = masteryPercent(rule)
  return (
    <div
      className="min-h-dvh bg-navy bg-cover bg-center p-6 text-ivory"
      style={{ backgroundImage: "linear-gradient(rgba(22,35,63,.88), rgba(22,35,63,.94)), url('/bg/office.png')" }}
    >
      <header className="mx-auto max-w-2xl">
        <h1 className="font-mono text-3xl font-black tracking-widest text-mustard">발음탐정</h1>
        <p className="mt-1 text-sm text-ivory/60">글자는 거짓말한다. 소리의 증거를 찾아라.</p>
        <div className="mt-4 flex gap-4 text-sm">
          <div>🔥 연속 수사 <b>{streak?.count ?? 0}</b>일</div>
          <div className="flex-1">
            비음화 숙련도(전이 정답률) <b>{pct}%</b>
            <div className="mt-1 h-2 rounded bg-ivory/10"><div className="h-2 rounded bg-teal" style={{ width: `${pct}%` }} /></div>
          </div>
        </div>
      </header>
      <main className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 md:grid-cols-3">
        {list.map((c, i) => {
          const done = solved[c.id]
          return (
            <button key={c.id} onClick={() => onSelect(c)}
              className="rounded-xl border-2 border-ivory/15 bg-ivory/5 p-4 text-left hover:border-mustard">
              <div className="font-mono text-xs text-ivory/50">사건 {String(i + 1).padStart(3, '0')}</div>
              <div className="text-2xl font-black">{c.word}</div>
              <div className="mt-1 text-sm">{done ? `해결 ⭐×${done.badges}` : '미해결'}</div>
            </button>
          )
        })}
      </main>
      <footer className="mx-auto mt-8 max-w-2xl text-center text-xs text-ivory/40">
        비음화 골목 — 표준 발음법 제18항 · ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ
      </footer>
    </div>
  )
}
```

`game/src/App.tsx` 전체 교체:
```tsx
import { useState } from 'react'
import type { CaseData } from './data/types'
import { Home } from './screens/Home'
import { CasePlay } from './screens/CasePlay'

export default function App() {
  const [current, setCurrent] = useState<CaseData | null>(null)
  return current
    ? <CasePlay key={current.id} c={current} onExit={() => setCurrent(null)} />
    : <Home onSelect={setCurrent} />
}
```
`game/src/App.css`는 삭제, `main.tsx`에서 `./index.css`만 import 확인. Vite 기본 데모 파일(`assets/react.svg` 참조 등) 제거.

- [ ] **Step 3: 전체 테스트+빌드** — Run: `npx vitest run && npm run build` → Expected: 전부 PASS, 빌드 성공
- [ ] **Step 4: 커밋** — `git add -A && git commit -m "feat: 5국면 수사 플레이 + 수사 본부 화면"`

---

### Task 10: 브라우저 E2E 검증 (수동, superpowers:verification-before-completion)

**Files:** 없음 (수정은 발견된 버그에 한함)

- [ ] **Step 1: 서버 기동** — Browser 패널에서 `preview_start`(name: "game"). Expected: 5173 기동.
- [ ] **Step 2: 사건 001 행복 경로 완주** — Home→국물 선택→intro 대사 클릭 진행→받침 ㄱ·첫소리 ㅁ 탭(빨간 단서 강조)→받침 조립 ㅇ→도출 ㅇ→전이 '먹물' ㅇ→판결 카드(⭐3, [궁물], 제18항 스탬프)→수사 본부 복귀, 사건 카드 "해결 ⭐×3", 숙련도 100%, 연속 1일.
- [ ] **Step 3: 오답·힌트 경로** — 다른 사건에서: 잘못된 자모 탭(무반응 확인), 예측 오답(찡그림 스프라이트+buzz), 용의자 좁히기 사용(예측 배지 ☆), 전이 오답(미제 표기+숙련도 하락) 확인.
- [ ] **Step 4: 새로고침 지속성** — 새로고침 후 해결 표시·숙련도·연속일수 유지(localStorage) 확인.
- [ ] **Step 5: 콘솔 오류 0 확인** — `read_console_messages`(onlyErrors) → Expected: 없음. 발견 버그는 즉시 수정 후 재검증.
- [ ] **Step 6: 스크린샷 3장** (Home / 조사 / 판결) 캡처해 사용자에게 전송, 최종 커밋 — `git add -A && git commit -m "fix: E2E 검증 반영"` (변경 있을 때만)

---

## Self-Review 결과 (작성 후 점검)

1. **스펙 커버리지 (v3 §15 Phase 0):** 비음화 10사건+전이쌍 ✓(T2) · 5국면 루프 ✓(T4/T9) · 소리 캐릭터+최소 대화창 ✓(T5) · 예측(입력) ✓(T7) · 도출 ✓(T8) · 전이 1문항 ✓(T4/T9) · 전이 기반 숙련도 ✓(T3) · 연속일수 ✓(T3) · 효과음 ✓(T8). **의도적 제외(스펙에 없음):** 미제 보관소 재출제 스케줄(§15 Phase 1), 긴급 추적, 시험 모드 토글(상시 병기로 대체).
2. **플레이스홀더 스캔:** "TBD/TODO/적절히" 없음 — 데이터 10건 전량, 대사 전문, 컴포넌트 전체 코드 수록 확인.
3. **타입 일관성:** `FlowAction`/`FlowState`(T4) ↔ CasePlay(T9) 시그니처 일치, `PredictSpec`(T2) ↔ PredictBuilder(T7) 일치, `recordCase(id, badges, {attempts, correct}, today)`(T3) ↔ T9 호출 일치 확인.
4. **콘텐츠 검수 게이트:** 30개 단어(본 10 + 전이 20)의 표준발음은 무결성 테스트(기계 검증) + **사용자(란하) 최종 눈검수**가 필요 — Task 10 스크린샷 시점에 단어 목록 표를 함께 제시할 것 (v3 §14 "사람 최종 검수").
