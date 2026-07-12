import type { CaseData, RuleId } from '../data/types'
import { RULES, RULE_ORDER, ACCENT_HEX } from '../data/rules'
import { ALL_CASES, casesByRule } from '../data/cases'
import { useProgress } from '../store/progress'
import { totalXp, rankFor } from '../store/helpers'
import { Kicker } from '../components/ui/Paper'
import { Stamp } from '../components/ui/Stamp'
import { Icon } from '../components/ui/Icon'
import { DossierLayout } from '../components/DossierLayout'

export function CaseMap({
  onEnterRegion,
  onArchive,
  onVillains,
  onBoss,
}: {
  onEnterRegion: (ruleId: RuleId) => void
  onArchive: () => void
  onVillains: () => void
  onBoss: () => void
}) {
  const { solved, streak, bossCleared } = useProgress()
  const allCleared = RULE_ORDER.every((r) => {
    const cs = casesByRule(r)
    return cs.length > 0 && cs.every((c) => solved[c.id]?.cleared)
  })
  const xp = totalXp(solved)
  const rank = rankFor(xp)
  const rankProgress = rank.next ? Math.min(1, (xp - rank.min) / (rank.next.min - rank.min)) : 1

  const coldCases = (ALL_CASES as CaseData[]).filter((c) => solved[c.id] && !solved[c.id].cleared)

  return (
    <DossierLayout tab="발음 수사대 · 사건 지도" stamp={<Stamp rotate={-9} className="text-lead">기밀</Stamp>}>
      <header>
        <Kicker><Icon name="file" size={14} /> 표준 발음법 사건 지도</Kicker>
        <h1 className="mt-2 text-display font-extrabold leading-none tracking-tight text-ink">발음탐정</h1>
        <p className="mt-2 text-lead text-ink-soft">글자는 거짓말한다. 소리의 증거를 찾아라.</p>

        {/* 탐정 계급 */}
        <div className="mt-5 flex flex-col gap-3 border-y border-dashed border-edge py-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-1.5 text-ink">
            <Icon name="flame" size={17} className="text-stamp" />
            <span className="text-meta text-ink-soft">연속 수사</span>
            <b className="font-type text-ink">{streak?.count ?? 0}</b>
            <span className="text-meta text-ink-soft">일</span>
          </div>
          <div className="flex-1">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="inline-flex items-center gap-1 text-ink">
                <Icon name="star" size={14} className="text-gold-deep" />
                <b>{rank.title}</b>
              </span>
              <span className="font-type text-meta text-ink-soft">
                {rank.next ? `별 ${xp} · 다음 승급까지 ${rank.next.min - xp}` : `별 ${xp} · 최고 계급`}
              </span>
            </div>
            <div className="h-2 overflow-hidden bg-ink/15" style={{ borderRadius: 'var(--radius-sm)' }}>
              <div className="h-full bg-gold-deep" style={{ width: `${rankProgress * 100}%`, borderRadius: 'var(--radius-sm)' }} />
            </div>
          </div>
        </div>
      </header>

      {/* 지역 카드 */}
      <main className="mt-5 grid gap-3 sm:grid-cols-2">
        {RULE_ORDER.map((ruleId) => {
          const rule = RULES[ruleId]
          const cases = casesByRule(ruleId)
          const done = cases.filter((c) => solved[c.id]?.cleared).length
          const pct = Math.round((done / cases.length) * 100)
          const hex = ACCENT_HEX[rule.region.accent]
          return (
            <button
              key={ruleId}
              onClick={() => onEnterRegion(ruleId)}
              className="paper paper-grain group relative flex flex-col p-4 text-left transition duration-150 hover:-translate-y-0.5 hover:-rotate-[.5deg] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-manila"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: hex, borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)' }} />
              <div className="mt-1 flex items-center justify-between">
                <span className="font-type text-meta font-semibold text-ink-faint">{rule.clause}</span>
                {done === cases.length && <Stamp tone="solved" rotate={-4} className="text-xs">완결</Stamp>}
              </div>
              <div className="mt-1 text-xl font-extrabold text-ink">{rule.region.title}</div>
              <p className="mt-0.5 text-meta text-ink-soft">{rule.region.tagline}</p>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-meta text-ink-soft">
                  <span>수사 진척</span>
                  <b className="font-type text-ink">{done}/{cases.length}</b>
                </div>
                <div className="h-1.5 overflow-hidden bg-ink/15" style={{ borderRadius: 'var(--radius-sm)' }}>
                  <div className="h-full" style={{ width: `${pct}%`, background: hex, borderRadius: 'var(--radius-sm)' }} />
                </div>
              </div>
            </button>
          )
        })}
      </main>

      {/* 최종 사건 — 전 지역 검거 시 해금 */}
      {allCleared && (
        <button
          onClick={onBoss}
          className="mt-4 flex w-full items-center justify-between border-2 border-gold bg-night-800 px-4 py-3.5 text-left text-parch shadow-[0_0_30px_-8px_var(--color-gold)] transition hover:bg-night-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <span className="inline-flex items-center gap-2 font-black">
            <Icon name="alert" size={18} className="text-gold" /> 최종 사건 — 소리 도둑
          </span>
          <span className="font-type text-meta text-parch-soft">{bossCleared ? '검거 완료 · 재대치' : '흑막 대치'}</span>
        </button>
      )}

      {/* 수배 파일 + 미제 보관소 */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <button
          onClick={onVillains}
          className="flex w-full items-center justify-between border border-edge bg-manila-deep/60 px-4 py-3 text-left transition hover:bg-manila-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <span className="inline-flex items-center gap-2 font-bold text-ink">
            <Icon name="search" size={17} className="text-ink-soft" /> 수배 파일
          </span>
          <span className="font-type text-meta text-ink-soft">범인 도감</span>
        </button>
        <button
          onClick={onArchive}
          className="flex w-full items-center justify-between border border-edge bg-manila-deep/60 px-4 py-3 text-left transition hover:bg-manila-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <span className="inline-flex items-center gap-2 font-bold text-ink">
            <Icon name="alert" size={17} className="text-stamp-deep" /> 미제 보관소
          </span>
          <span className="font-type text-meta text-ink-soft">
            {coldCases.length > 0 ? `미제 ${coldCases.length}건` : '약점 분석'}
          </span>
        </button>
      </div>
    </DossierLayout>
  )
}
