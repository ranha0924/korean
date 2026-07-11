import type { CSSProperties, ReactNode } from 'react'

/** 잉크 고무도장 — 해결/미제 등 상태 표시. 이모지 배지를 대체한다. */
export function Stamp({
  tone = 'red',
  slam = false,
  rotate = -7,
  className = '',
  children,
}: {
  tone?: 'red' | 'solved'
  slam?: boolean
  rotate?: number
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={`stamp ${tone === 'solved' ? 'stamp-solved' : ''} ${slam ? 'stamp-slam' : ''} ${className}`}
      style={{ '--stamp-rot': `${rotate}deg` } as CSSProperties}
    >
      {children}
    </span>
  )
}
