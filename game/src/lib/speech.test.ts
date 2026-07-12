import { describe, it, expect, afterEach, vi } from 'vitest'

class MockUtterance {
  text: string
  lang = ''
  rate = 1
  voice: unknown = null
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}

function installSynthMock(voices: Array<{ lang: string; name: string }> = []) {
  const speak = vi.fn()
  const cancel = vi.fn()
  const synth = {
    getVoices: () => voices,
    speak,
    cancel,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }
  vi.stubGlobal('speechSynthesis', synth)
  vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)
  return { synth, speak, cancel }
}

describe('speech (Web Speech API 래퍼)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('API가 있으면 speechSupported=true', async () => {
    installSynthMock()
    const { speechSupported } = await import('./speech')
    expect(speechSupported()).toBe(true)
  })

  it('connected 모드: 텍스트 그대로·ko-KR로 재생', async () => {
    const { speak: speakFn } = installSynthMock()
    const { speak } = await import('./speech')
    speak('궁물', { mode: 'connected' })
    expect(speakFn).toHaveBeenCalledOnce()
    const u = speakFn.mock.calls[0][0]
    expect(u.text).toBe('궁물')
    expect(u.lang).toBe('ko-KR')
  })

  it('citation 모드: 음절을 쉼표로 끊어 또박또박', async () => {
    const { speak: speakFn } = installSynthMock()
    const { speak } = await import('./speech')
    speak('국물', { mode: 'citation' })
    expect(speakFn.mock.calls[0][0].text).toBe('국, 물')
  })

  it('재생 전 cancel로 진행 중 발화를 끊는다', async () => {
    const { cancel } = installSynthMock()
    const { speak } = await import('./speech')
    speak('가치')
    expect(cancel).toHaveBeenCalled()
  })

  it('ko-KR 음성을 우선 선택', async () => {
    const ko = { lang: 'ko-KR', name: 'Korean' }
    const en = { lang: 'en-US', name: 'English' }
    const { speak: speakFn } = installSynthMock([en, ko])
    const { speak } = await import('./speech')
    speak('바치')
    expect(speakFn.mock.calls[0][0].voice).toBe(ko)
  })

  it('빈 문자열은 재생하지 않는다', async () => {
    const { speak: speakFn } = installSynthMock()
    const { speak } = await import('./speech')
    speak('')
    expect(speakFn).not.toHaveBeenCalled()
  })

  it('stopSpeaking은 cancel을 호출', async () => {
    const { cancel } = installSynthMock()
    const { stopSpeaking } = await import('./speech')
    stopSpeaking()
    expect(cancel).toHaveBeenCalled()
  })
})
