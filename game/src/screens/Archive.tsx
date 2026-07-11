import type { CaseData } from '../data/types'
import { RULES, RULE_ORDER, ACCENT_HEX } from '../data/rules'
import { ALL_CASES, casesByRule } from '../data/cases'
import { useProgress, ruleStat } from '../store/progress'
import { masteryPercent } from '../store/helpers'
import { Kicker } from '../components/ui/Paper'
import { Icon } from '../components/ui/Icon'
import { DossierLayout } from '../components/DossierLayout'

export function Archive({
  onOpen,
  onBack,
}: {
  onOpen: (c: CaseData) => void
  onBack: () => void
}) {
  const { solved, rules } = useProgress()
  const coldCases = (ALL_CASES as CaseData[]).filter((c) => solved[c.id] && !solved[c.id].cleared)

  // 약점: 시도한 규칙 중 정답률이 낮은 순
  const weakness = RULE_ORDER.map((ruleId) => {
    const stat = ruleStat(rules, ruleId)
    const total = casesByRule(ruleId).length
    const cleared = casesByRule(ruleId).filter((c) => solved[c.id]?.cleared).length
    return { ruleId, stat, mastery: masteryPercent(stat), total, cleared }
  })
  const weakest = [...weakness].filter((w) => w.stat.attempts > 0).sort((a, b) => a.mastery - b.mastery)[0]

  return (
    <DossierLayout
      tab="미제 사건 보관소 · COLD CASES"
      bg="office"
      accent="stamp"
      sprite="thinking"
      onBack={onBack}
      backLabel="사건 지도"
    >
      <header>
        <Kicker><Icon name="alert" size={14} /> 미제 사건 보관소</Kicker>
        <h1 className="mt-2 text-title font-extrabold leading-tight tracking-tight text-ink">재수사 파일</h1>
        <p className="mt-1 text-meta text-ink-soft">
          {weakest
            ? `지금 가장 약한 수법은 “${RULES[weakest.ruleId].name}” — 정답률 ${weakest.mastery}%. 다시 파고들어 볼까요?`
            : '아직 미제가 없어요. 사건을 풀수록 약점이 여기 모입니다.'}
        </p>
      </header>

      {/* 약점 분석 */}
      <section className="mt-4">
        <div className="mb-2 text-meta font-bold text-ink-soft">규칙별 약점 분석 (전이 정답률)</div>
        <div className="space-y-2">
          {weakness.map((w) => {
            const hex = ACCENT_HEX[RULES[w.ruleId].region.accent]
            const attempted = w.stat.attempts > 0
            return (
              <div key={w.ruleId} className="flex items-center gap-3">
                <span className="w-28 shrink-0 text-meta font-semibold text-ink">{RULES[w.ruleId].name}</span>
                <div className="h-2.5 flex-1 overflow-hidden bg-ink/15" style={{ borderRadius: 'var(--radius-sm)' }}>
                  <div className="h-full" style={{ width: `${attempted ? w.mastery : 0}%`, background: hex, borderRadius: 'var(--radius-sm)' }} />
                </div>
                <span className="w-16 shrink-0 text-right font-type text-meta text-ink-soft">
                  {attempted ? `${w.mastery}%` : '미수사'}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* 미제 목록 */}
      <section className="mt-5">
        <div className="mb-2 text-meta font-bold text-ink-soft">재수사 대기 ({coldCases.length})</div>
        {coldCases.length === 0 ? (
          <div className="border border-dashed border-edge px-4 py-6 text-center text-meta text-ink-faint" style={{ borderRadius: 'var(--radius-sm)' }}>
            미제 사건이 없습니다. 전이(새 단어 적용)에 실패한 사건이 이곳에 보관돼요.
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {coldCases.map((c) => (
              <button
                key={c.id}
                onClick={() => onOpen(c)}
                className="paper paper-grain group flex items-center justify-between p-3 text-left transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-manila"
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                <span>
                  <span className="block text-lg font-extrabold text-ink">{c.word}</span>
                  <span className="font-type text-meta text-ink-faint">{RULES[c.ruleId].region.title}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-meta font-bold text-stamp-deep">
                  재수사 <Icon name="chevron" size={13} className="-rotate-90" />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </DossierLayout>
  )
}
