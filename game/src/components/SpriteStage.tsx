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
