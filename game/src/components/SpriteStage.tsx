import type { ReactNode } from 'react'
import type { Sprite } from '../data/types'

/**
 * VN 무대: 배경을 듀오톤 인쇄물로 처리(회화풍 AI 티 억제) + 필름 그레인 + 비네트.
 * 좌측 캐릭터는 케이스포토 톤으로 장면에 녹인다. children 은 그 위 UI 레이어.
 */
export function SpriteStage({
  sprite,
  bg = 'alley',
  children,
}: {
  sprite: Sprite
  bg?: 'alley' | 'office'
  children: ReactNode
}) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-night-900">
      {/* 배경 — 듀오톤 */}
      <div className="absolute inset-0 bg-cover bg-center duo-photo" style={{ backgroundImage: `url('/bg/${bg}.webp')` }} />
      <div className="absolute inset-0 duo-shadow" />
      <div className="absolute inset-0 duo-light" />

      {/* 캐릭터 — 좌측 하단, 인쇄물 톤 */}
      <img
        key={sprite}
        src={`/sprites/sori_${sprite}.webp`}
        alt={`소리 (${sprite})`}
        decoding="async"
        className="case-photo pointer-events-none absolute bottom-0 left-0 h-[50dvh] max-w-none origin-bottom-left object-contain object-left-bottom opacity-95 drop-shadow-[0_12px_34px_rgba(0,0,0,.6)] animate-[spritein_.3s_cubic-bezier(.2,.8,.2,1)] md:h-[80dvh] md:-left-6 lg:h-[86dvh]"
      />

      {/* 필름 그레인 + 비네트 — 장면·캐릭터 위로 */}
      <div className="absolute inset-0 film-grain" />
      <div className="absolute inset-0 vignette" />

      <div className="relative z-10 min-h-dvh">{children}</div>
    </div>
  )
}
