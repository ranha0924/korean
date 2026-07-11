import type { ReactNode } from 'react'
import { ACCENT_HEX, type BgKey, type AccentKey } from '../data/rules'
import type { Sprite } from '../data/types'
import { Icon } from './ui/Icon'

/**
 * 메뉴 화면(수사 지도·지역·보관소) 공용 셸.
 * 듀오톤 배경 + 지역 강조색 틴트 + 우측 캐릭터 + 스크롤되는 마닐라 도시에(폴더 탭).
 */
export function DossierLayout({
  tab,
  bg = 'office',
  accent = 'gold',
  sprite = 'idle',
  onBack,
  backLabel = '뒤로',
  stamp,
  children,
}: {
  tab: string
  bg?: BgKey
  accent?: AccentKey
  sprite?: Sprite
  onBack?: () => void
  backLabel?: string
  stamp?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-night-900 text-parch">
      {/* 배경 */}
      <div className="absolute inset-0 bg-cover bg-center duo-photo" style={{ backgroundImage: `url('/bg/${bg}.webp')` }} />
      <div className="absolute inset-0 duo-shadow" />
      <div className="absolute inset-0 duo-light" />
      <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 30% 15%, ${ACCENT_HEX[accent]}44, transparent 68%)`, mixBlendMode: 'soft-light' }} />
      <div className="absolute inset-0 film-grain" />
      <div className="absolute inset-0 vignette" />

      {/* 캐릭터 — 우측 고정 */}
      <img
        src={`/sprites/sori_${sprite}.webp`}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="case-photo pointer-events-none fixed bottom-0 right-0 z-10 hidden h-[86dvh] max-w-none object-contain object-bottom opacity-95 drop-shadow-[0_14px_34px_rgba(0,0,0,.6)] lg:block"
      />

      {/* 뒤로가기 탭 */}
      {onBack && (
        <button
          onClick={onBack}
          className="absolute left-4 top-4 z-30 inline-flex items-center gap-1.5 border border-edge bg-manila px-3 py-1.5 text-meta font-semibold text-ink transition hover:bg-manila-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 md:left-7 md:top-6"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Icon name="back" size={15} /> {backLabel}
        </button>
      )}

      {/* 스크롤 영역 */}
      <div className="relative z-20 h-dvh overflow-y-auto">
        <div className="flex min-h-full px-4 py-12 lg:pr-[22rem]">
          <div className="paper paper-manila paper-grain m-auto w-full max-w-2xl -rotate-[.35deg] animate-[fadein_.4s_ease-out] px-5 pb-6 pt-7 md:px-9 md:pb-8 md:pt-9">
            {/* 폴더 탭 */}
            <div
              className="absolute left-6 top-0 -translate-y-[calc(100%-1px)] bg-manila-deep px-4 py-1.5 text-ink-soft"
              style={{ borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)', borderColor: 'var(--color-edge)', borderStyle: 'solid', borderWidth: '1px 1px 0' }}
            >
              <span className="font-type text-meta font-semibold tracking-tight">{tab}</span>
            </div>
            {stamp && <div className="pointer-events-none absolute right-4 top-4 md:right-7 md:top-6">{stamp}</div>}
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
