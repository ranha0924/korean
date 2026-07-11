import type { ReactNode } from 'react'

/** 증거 태그 — 압정 구멍 + 꼬리표 모양. 사건 번호 등 메타 라벨에 쓴다. */
export function Tag({
  children,
  className = '',
  tone = 'manila',
}: {
  children: ReactNode
  className?: string
  tone?: 'manila' | 'dark'
}) {
  const dark = tone === 'dark'
  return (
    <span
      className={`relative inline-flex items-center py-1 pl-5 pr-2.5 font-type text-meta font-semibold ${
        dark ? 'bg-night-700 text-parch-soft' : 'bg-manila-deep text-ink-soft'
      } ${className}`}
      style={{ clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 12px 100%, 0 50%)' }}
    >
      {/* 압정 구멍 */}
      <span
        aria-hidden="true"
        className="absolute left-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full"
        style={{ background: 'rgba(0,0,0,.32)', boxShadow: 'inset 0 1px 1px rgba(0,0,0,.5)' }}
      />
      {children}
    </span>
  )
}
