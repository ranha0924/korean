import { useEffect, useState } from 'react'
import type { SceneLine, Sprite } from '../data/types'
import { useTypewriter } from '../lib/useTypewriter'

interface Props {
  lines: SceneLine[]
  onAllDone: () => void
  onSpriteChange: (s: Sprite) => void
}

/** 하단 풀폭 VN 대화 바 — 이름표 탭 + 타자기 대사. 클릭: 타이핑 스킵 / 다음 줄 / 종료. */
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
      aria-label="대사 진행"
      className="group block w-full text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
    >
      <div className="relative mx-auto max-w-5xl">
        {/* 이름표 탭 */}
        <div className="absolute -top-3.5 left-5 z-10 rounded-lg bg-mustard px-4 py-1 text-sm font-black tracking-wide text-navy shadow-lg ring-1 ring-black/10">
          {line.speaker}
        </div>

        {/* 대사 패널 */}
        <div className="min-h-[8.5rem] rounded-2xl border border-mustard/35 bg-navy/85 px-6 pb-5 pt-7 text-ivory shadow-[0_-6px_44px_rgba(0,0,0,.5)] ring-1 ring-inset ring-white/10 backdrop-blur-md transition-colors group-hover:border-mustard/55 md:min-h-[9.5rem] md:px-9 md:pt-8">
          <p className="whitespace-pre-wrap text-lg leading-relaxed tracking-tight md:text-2xl md:leading-[1.7]">
            {tw.shown}
            {!tw.done && <span className="ml-0.5 inline-block animate-pulse text-mustard">▍</span>}
          </p>
          <div className="mt-3 h-4 text-right text-xs text-ivory/45">
            {tw.done ? <span className="animate-pulse">▼ 클릭해서 계속</span> : null}
          </div>
        </div>
      </div>
    </button>
  )
}
