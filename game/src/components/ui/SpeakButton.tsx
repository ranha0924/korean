import { useEffect, useRef, useState } from 'react'
import { speak, speechSupported, stopSpeaking, warmVoices, type SpeakOptions } from '../../lib/speech'
import { Icon } from './Icon'

interface Props {
  /** 읽을 텍스트 — connected면 그대로(실제 발음), citation이면 글자 그대로 */
  text: string
  mode?: SpeakOptions['mode']
  label: string
  /** 강조 스타일(실제 발음 버튼용) */
  tone?: 'default' | 'accent'
}

/** 한국어 발음 재생 버튼 — 미지원 환경에서는 렌더하지 않는다. */
export function SpeakButton({ text, mode = 'connected', label, tone = 'default' }: Props) {
  const [supported, setSupported] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    warmVoices()
    setSupported(speechSupported())
    return () => {
      window.clearTimeout(timer.current)
      stopSpeaking()
    }
  }, [])

  if (!supported) return null

  const onClick = () => {
    window.clearTimeout(timer.current)
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    speak(text, { mode, onEnd: () => setSpeaking(false) })
    // 안전장치: 음성 미탑재 환경에서 onend가 안 오면 상태가 멈추므로 대략적 시간 후 해제
    timer.current = window.setTimeout(() => setSpeaking(false), 400 + [...text].length * 750)
  }

  const base =
    'inline-flex items-center gap-1.5 border px-2.5 py-1 text-meta font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep'
  const toneClass =
    tone === 'accent'
      ? 'border-stamp bg-stamp/10 text-stamp-deep hover:bg-stamp/20'
      : 'border-edge bg-manila text-ink-soft hover:bg-manila-deep'
  const activeClass = speaking ? 'ring-2 ring-gold-deep' : ''

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} 발음 듣기`}
      className={`${base} ${toneClass} ${activeClass}`}
      style={{ borderRadius: 'var(--radius-sm)' }}
    >
      <Icon name="volume" size={14} className={speaking ? 'animate-pulse' : undefined} />
      {label}
    </button>
  )
}
