import { useEffect, useRef, useState } from 'react'
import type { Character, SceneLine, Sprite } from '../data/types'
import { useTypewriter } from '../lib/useTypewriter'
import { useProgress } from '../store/progress'
import { voiceBlip } from '../lib/audio'
import { Icon } from './ui/Icon'

interface Props {
  lines: SceneLine[]
  onAllDone: () => void
  onSpriteChange: (s: Sprite) => void
  onCharChange?: (c: Character) => void
}

/** 대사 속 '탐정님' 호칭을 플레이어(팀장) 이름으로 개인화 */
function personalize(text: string, name: string): string {
  return text.replace(/탐정님/g, name ? `${name} 팀장님` : '팀장님')
}

/** 하단 풀폭 VN 대화 바 — 이름표 탭 + 타자기 대사 + 캐릭터별 블립. 클릭: 타이핑 스킵 / 다음 줄 / 종료. */
export function DialogueBox({ lines, onAllDone, onSpriteChange, onCharChange }: Props) {
  const playerName = useProgress((p) => p.playerName)
  const [idx, setIdx] = useState(0)
  const line = lines[Math.min(idx, lines.length - 1)]
  const char: Character = line.char ?? 'sori'
  const text = personalize(line.line, playerName)
  const speaker = char === 'chief' ? (playerName ? `${playerName} 팀장` : '팀장') : line.speaker
  const tw = useTypewriter(text)

  // 스프라이트·화자는 현재 줄에 맞춤 — 렌더 중 부모 setState 금지, effect에서만
  useEffect(() => {
    onSpriteChange(line.sprite)
    onCharChange?.(char)
  }, [idx]) // eslint-disable-line react-hooks/exhaustive-deps

  // 타자기 진행에 맞춰 캐릭터별 블립 — 두 글자마다, 공백·문장부호는 건너뛴다
  const prevLen = useRef(0)
  useEffect(() => {
    const len = tw.shown.length
    if (len > prevLen.current && !tw.done) {
      const ch = tw.shown[len - 1]
      if (len % 2 === 0 && ch && /\S/.test(ch) && !'.,…!?~'.includes(ch)) voiceBlip(char)
    }
    prevLen.current = len
  }, [tw.shown, char, tw.done])

  function advance() {
    if (!tw.done) return tw.skip()
    if (idx + 1 < lines.length) setIdx(idx + 1)
    else onAllDone()
  }

  return (
    <button
      onClick={advance}
      aria-label="대사 진행"
      className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <div className="relative mx-auto max-w-5xl">
        {/* 이름표 명패 — 화자별 색 */}
        <div
          className={`absolute -top-3 left-5 z-10 px-4 py-1 text-meta font-extrabold tracking-tight shadow-[2px_2px_0_rgba(0,0,0,.35)] ${
            char === 'chief' ? 'bg-night-600 text-parch' : 'bg-gold text-navy'
          }`}
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          {speaker}
        </div>

        {/* 대사 패널 — 불투명 나이트 서페이스 + 상단 골드 룰 */}
        <div
          className="min-h-[8.5rem] border-x border-b border-night-600 border-t-2 border-t-gold bg-night-800 px-6 pb-5 pt-7 text-parch shadow-[0_-6px_44px_rgba(0,0,0,.55)] md:min-h-[9.5rem] md:px-9 md:pt-8"
          style={{ borderRadius: 'var(--radius)' }}
        >
          <p className="whitespace-pre-wrap text-lg leading-relaxed tracking-tight md:text-2xl md:leading-[1.7]">
            {tw.shown}
            {!tw.done && <span className="ml-0.5 inline-block animate-pulse font-type text-gold">▍</span>}
          </p>
          <div className="mt-3 flex h-4 items-center justify-end gap-1 text-xs text-parch-faint">
            {tw.done ? (
              <>
                <span>클릭해서 계속</span>
                <Icon name="chevron" size={13} className="animate-pulse" />
              </>
            ) : null}
          </div>
        </div>
      </div>
    </button>
  )
}
