/**
 * Web Speech API 래퍼 — 한국어(ko-KR) 발음 재생.
 * 음성 목록은 비동기로 로드되므로 캐시한다. 미지원 환경(SSR·구형 브라우저·음성 없음)에서는 조용히 무시.
 */

let koVoice: SpeechSynthesisVoice | null | undefined // undefined=미탐색, null=탐색했으나 없음
let listening = false

function synth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null
  return window.speechSynthesis ?? null
}

/** 브라우저가 음성 합성 API를 지원하는지 */
export function speechSupported(): boolean {
  return synth() != null && typeof window !== 'undefined' && 'SpeechSynthesisUtterance' in window
}

function pickKoVoice(s: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = s.getVoices()
  if (!voices.length) return null
  return (
    voices.find((v) => v.lang === 'ko-KR') ??
    voices.find((v) => v.lang?.toLowerCase().startsWith('ko')) ??
    null
  )
}

/** 음성 목록을 미리 로드(voiceschanged 대기). 최초 상호작용 전에 호출해 두면 첫 재생이 매끄럽다. */
export function warmVoices(): void {
  const s = synth()
  if (!s || koVoice !== undefined) return
  koVoice = pickKoVoice(s)
  if (koVoice == null && !listening) {
    listening = true
    const on = () => {
      koVoice = pickKoVoice(s)
      if (koVoice) {
        s.removeEventListener('voiceschanged', on)
        listening = false
      }
    }
    s.addEventListener('voiceschanged', on)
  }
}

export interface SpeakOptions {
  /** connected(기본): 그대로 읽어 음운변동이 적용된 실제 발음. citation: 음절을 끊어 글자 그대로 또박또박. */
  mode?: 'connected' | 'citation'
  rate?: number
  onStart?: () => void
  onEnd?: () => void
}

/** 텍스트를 한국어로 읽는다. */
export function speak(text: string, opts: SpeakOptions = {}): void {
  const s = synth()
  if (!s || !text) return
  try {
    s.cancel() // 진행 중 발화 중단(버튼 연타 대비)
    const spoken = opts.mode === 'citation' ? [...text].join(', ') : text
    const u = new SpeechSynthesisUtterance(spoken)
    u.lang = 'ko-KR'
    u.rate = opts.rate ?? (opts.mode === 'citation' ? 0.75 : 0.95)
    if (koVoice === undefined) koVoice = pickKoVoice(s)
    if (koVoice) u.voice = koVoice
    if (opts.onStart) u.onstart = opts.onStart
    if (opts.onEnd) {
      u.onend = opts.onEnd
      u.onerror = opts.onEnd
    }
    s.speak(u)
  } catch {
    opts.onEnd?.()
  }
}

export function stopSpeaking(): void {
  try {
    synth()?.cancel()
  } catch {
    /* 무시 */
  }
}
