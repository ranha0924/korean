import type { ReactNode } from 'react'

/** 불투명 종이 표면 — 반투명 글래스 패널을 대체한다. 배경 그림이 절대 비치지 않는다. */
export function Paper({
  tone = 'paper',
  className = '',
  children,
}: {
  tone?: 'paper' | 'manila'
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`paper paper-grain ${tone === 'manila' ? 'paper-manila' : ''} ${className}`}>
      {children}
    </div>
  )
}

/** 종이 위 소제목 라벨 — tracking-widest 자간벌리기·장식 mono를 대체. */
export function Kicker({
  children,
  onDark = false,
  className = '',
}: {
  children: ReactNode
  onDark?: boolean
  className?: string
}) {
  return <div className={`kicker ${onDark ? 'kicker-ondark' : ''} ${className}`}>{children}</div>
}
