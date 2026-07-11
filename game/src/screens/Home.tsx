import cases from '../data/nasalization.json'
import type { CaseData } from '../data/types'
import { useProgress } from '../store/progress'
import { masteryPercent } from '../store/helpers'
import { Paper, Kicker } from '../components/ui/Paper'
import { Stamp } from '../components/ui/Stamp'
import { Tag } from '../components/ui/Tag'
import { Icon } from '../components/ui/Icon'

export function Home({ onSelect }: { onSelect: (c: CaseData) => void }) {
  const { solved, rule, streak } = useProgress()
  const list = cases as CaseData[]
  const pct = masteryPercent(rule)

  return (
    <div className="relative min-h-dvh overflow-hidden bg-night-900 text-parch">
      {/* 책상 배경 — 듀오톤 인쇄물 처리 */}
      <div className="absolute inset-0 bg-cover bg-center duo-photo" style={{ backgroundImage: "url('/bg/office.webp')" }} />
      <div className="absolute inset-0 duo-shadow" />
      <div className="absolute inset-0 duo-light" />
      <div className="absolute inset-0 film-grain" />
      <div className="absolute inset-0 vignette" />

      {/* 캐릭터 — 우측 고정. 도시에는 우측 여백(lg:pr)으로 겹침을 원천 차단 */}
      <img
        src="/sprites/sori_idle.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        className="case-photo pointer-events-none fixed bottom-0 right-0 z-10 hidden h-[86dvh] max-w-none object-contain object-bottom opacity-95 drop-shadow-[0_14px_34px_rgba(0,0,0,.6)] lg:block"
      />

      {/* 스크롤 영역 — m-auto로 중앙정렬하되 내용이 길면 위에서부터 스크롤(탭 잘림 방지) */}
      <div className="relative z-20 h-dvh overflow-y-auto">
        <div className="flex min-h-full px-4 py-12 lg:pr-[22rem]">
          <div className="m-auto w-full max-w-2xl animate-[fadein_.4s_ease-out]">
            <Paper tone="manila" className="relative -rotate-[.35deg] px-5 pb-6 pt-7 md:px-9 md:pb-8 md:pt-9">
              {/* 폴더 탭 */}
              <div
                className="absolute left-6 top-0 -translate-y-[calc(100%-1px)] bg-manila-deep px-4 py-1.5 text-ink-soft"
                style={{ borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)', borderColor: 'var(--color-edge)', borderStyle: 'solid', borderWidth: '1px 1px 0' }}
              >
                <span className="font-type text-meta font-semibold tracking-tight">CASE FILES · 미해결 사건철</span>
              </div>

              {/* 기밀 도장 */}
              <div className="pointer-events-none absolute right-4 top-4 md:right-7 md:top-6">
                <Stamp rotate={-9} className="text-lead">기밀</Stamp>
              </div>

              {/* 헤더 */}
              <header className="relative">
                <Kicker><Icon name="file" size={14} /> 표준 발음법 제18항 — 비음화 계열</Kicker>
                <h1 className="mt-2 text-display font-extrabold leading-none tracking-tight text-ink">발음탐정</h1>
                <p className="mt-2 text-lead text-ink-soft">글자는 거짓말한다. 소리의 증거를 찾아라.</p>

                {/* 수사 기록 라인 */}
                <div className="mt-5 flex flex-col gap-3 border-y border-dashed border-edge py-3 sm:flex-row sm:items-center sm:gap-6">
                  <div className="flex items-center gap-1.5 text-ink">
                    <Icon name="flame" size={17} className="text-stamp" />
                    <span className="text-meta text-ink-soft">연속 수사</span>
                    <b className="font-type text-ink">{streak?.count ?? 0}</b>
                    <span className="text-meta text-ink-soft">일</span>
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 flex items-baseline justify-between">
                      <span className="text-meta text-ink-soft">비음화 숙련도 · 전이 정답률</span>
                      <b className="font-type text-ink">{pct}%</b>
                    </div>
                    <div className="h-2 overflow-hidden bg-ink/15" style={{ borderRadius: 'var(--radius-sm)' }}>
                      <div className="h-full bg-solved-deep" style={{ width: `${pct}%`, borderRadius: 'var(--radius-sm)' }} />
                    </div>
                  </div>
                </div>
              </header>

              {/* 사건 카드 */}
              <main className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                {list.map((c, i) => {
                  const done = solved[c.id]
                  return (
                    <button
                      key={c.id}
                      onClick={() => onSelect(c)}
                      className="paper paper-grain group relative flex flex-col p-3 text-left transition duration-150 hover:-translate-y-0.5 hover:-rotate-[.6deg] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-manila"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                    >
                      {/* 상태 탭 */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-1 ${done ? 'bg-solved' : 'bg-gold-deep'}`}
                        style={{ borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)' }}
                      />
                      <div className="mb-1.5 mt-1">
                        <Tag>CASE {String(i + 1).padStart(3, '0')}</Tag>
                      </div>
                      <div className="text-2xl font-extrabold leading-tight text-ink">{c.word}</div>
                      <div className="mt-2 min-h-6">
                        {done ? (
                          <div className="flex items-center gap-1.5">
                            <Stamp tone="solved" rotate={-5} className="text-meta">해결</Stamp>
                            <span className="flex" aria-label={`배지 ${done.badges}/3`}>
                              {[0, 1, 2].map((k) => (
                                <Icon key={k} name={k < done.badges ? 'star' : 'star-off'} size={13}
                                  className={k < done.badges ? 'text-gold-deep' : 'text-ink-faint'} />
                              ))}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-meta text-ink-faint">
                            <Icon name="pin" size={12} /> 미해결
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </main>

              <footer className="mt-6 border-t border-dashed border-edge pt-3 text-meta text-ink-faint">
                비음화 골목 · ㄱ·ㄷ·ㅂ 받침 뒤 ㄴ·ㅁ → ㅇ·ㄴ·ㅁ 으로 발음이 바뀐다.
              </footer>
            </Paper>
          </div>
        </div>
      </div>
    </div>
  )
}
