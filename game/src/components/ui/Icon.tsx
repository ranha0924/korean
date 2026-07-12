import type { ReactNode, SVGProps } from 'react'

/** 라인 아이콘 세트 — 게임 전역의 이모지를 대체한다. 모두 currentColor·1.6 스트로크. */
export type IconName =
  | 'flame'      // 연속 수사 스트릭
  | 'search'     // 단서 / 용의자 좁히기
  | 'star'       // 획득 배지
  | 'star-off'   // 미획득 배지
  | 'alert'      // 미제 경고
  | 'chevron'    // 대사 계속
  | 'back'       // 수사 본부로
  | 'file'       // 사건철
  | 'pin'        // 증거 압정
  | 'volume'     // 발음 듣기

const paths: Record<IconName, { fill?: boolean; el: ReactNode }> = {
  flame: { el: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z" /> },
  search: { el: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" /></> },
  star: { fill: true, el: <path d="M12 3.2 14.7 8.9l6.3.9-4.55 4.4 1.07 6.25L12 17.5 6.48 20.45 7.55 14.2 3 9.8l6.3-.9L12 3.2Z" /> },
  'star-off': { el: <path d="M12 3.2 14.7 8.9l6.3.9-4.55 4.4 1.07 6.25L12 17.5 6.48 20.45 7.55 14.2 3 9.8l6.3-.9L12 3.2Z" /> },
  alert: { el: <><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></> },
  chevron: { el: <path d="m6 9 6 6 6-6" /> },
  back: { el: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></> },
  file: { el: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /></> },
  pin: { el: <><path d="M12 2v6" /><circle cx="12" cy="12" r="4" /><path d="M12 16v6" /></> },
  volume: { el: <><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></> },
}

export function Icon({
  name,
  size = 18,
  className,
  ...rest
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  const spec = paths[name]
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={spec.fill ? 'currentColor' : 'none'}
      stroke={spec.fill ? 'none' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {spec.el}
    </svg>
  )
}
