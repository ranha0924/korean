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
