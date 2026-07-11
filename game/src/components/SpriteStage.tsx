import type { ReactNode } from 'react'
import type { Sprite } from '../data/types'

/**
 * VN 무대: 배경 풀블리드 + 시네마틱 스크림 + 좌측 캐릭터(하반신은 대화 바 뒤로).
 * children 은 그 위에 얹히는 UI 레이어.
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
    <div className="relative min-h-dvh overflow-hidden bg-navy">
      {/* 배경 */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('/bg/${bg}.png')` }}
      />
      {/* 대기감 스크림: 상단은 가독성, 하단은 대화 바를 위해 진하게, 좌측은 캐릭터 아래로 */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy/70 via-navy/25 to-navy/95" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy/55 via-transparent to-navy/25" />

      {/* 캐릭터 — 좌측 하단 고정, 등장 시 살짝 떠오름 */}
      <img
        key={sprite}
        src={`/sprites/sori_${sprite}.png`}
        alt={`소리 (${sprite})`}
        className="pointer-events-none absolute bottom-0 left-0 h-[50dvh] max-w-none origin-bottom-left object-contain object-left-bottom opacity-90 drop-shadow-[0_12px_34px_rgba(0,0,0,.55)] animate-[spritein_.3s_cubic-bezier(.2,.8,.2,1)] md:h-[80dvh] md:opacity-100 md:-left-6 lg:h-[86dvh]"
      />

      <div className="relative z-10 min-h-dvh">{children}</div>
    </div>
  )
}
