import type { CaseData, RuleId } from '../data/types'
import { RULES } from '../data/rules'
import { casesByRule } from '../data/cases'
import { useProgress } from '../store/progress'
import { masteryPercent, GRADE_META } from '../store/helpers'
import { ruleStat } from '../store/progress'
import { Kicker } from '../components/ui/Paper'
import { Stamp } from '../components/ui/Stamp'
import { Tag } from '../components/ui/Tag'
import { Icon } from '../components/ui/Icon'
import { DossierLayout } from '../components/DossierLayout'

export function Region({
  ruleId,
  onOpen,
  onBack,
}: {
  ruleId: RuleId
  onOpen: (c: CaseData) => void
  onBack: () => void
}) {
  const rule = RULES[ruleId]
  const cases = casesByRule(ruleId)
  const { solved, rules } = useProgress()
  const mastery = masteryPercent(ruleStat(rules, ruleId))

  return (
    <DossierLayout
      tab={`${rule.region.title} · ${rule.clause}`}
      bg={rule.region.bg}
      accent={rule.region.accent}
      onBack={onBack}
      backLabel="사건 지도"
    >
      <header>
        <Kicker><Icon name="file" size={14} /> {rule.clause} — {rule.name}</Kicker>
        <h1 className="mt-2 text-title font-extrabold leading-tight tracking-tight text-ink">{rule.region.title}</h1>
        <p className="mt-1 text-meta text-ink-soft">{rule.region.tagline}</p>
        <div
          className="mt-3 rotate-[-1deg] border-2 border-double border-stamp px-3 py-1.5 text-center text-meta font-extrabold tracking-tight text-stamp"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          {rule.formula}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-edge pt-2 text-meta text-ink-soft">
          <span>이 지역 숙련도(전이 정답률)</span>
          <b className="font-type text-ink">{mastery}%</b>
        </div>
      </header>

      <main className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {cases.map((c, i) => {
          const done = solved[c.id]
          const cleared = done?.cleared
          return (
            <button
              key={c.id}
              onClick={() => onOpen(c)}
              className="paper paper-grain group relative flex flex-col p-3 text-left transition duration-150 hover:-translate-y-0.5 hover:-rotate-[.6deg] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-manila"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${cleared ? 'bg-solved' : done ? 'bg-stamp' : 'bg-gold-deep'}`}
                style={{ borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)' }}
              />
              <div className="mb-1.5 mt-1">
                <Tag>CASE {String(i + 1).padStart(3, '0')}</Tag>
              </div>
              <div className="text-2xl font-extrabold leading-tight text-ink">{c.word}</div>
              <div className="mt-2 min-h-6">
                {cleared ? (
                  <div className="flex items-center gap-1.5">
                    {done.grade ? (
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center border-2 text-xs font-black ${GRADE_META[done.grade].ring} ${GRADE_META[done.grade].text}`}
                        style={{ borderRadius: 'var(--radius-sm)' }}
                        aria-label={`평점 ${done.grade}`}
                      >
                        {done.grade}
                      </span>
                    ) : (
                      <Stamp tone="solved" rotate={-5} className="text-meta">해결</Stamp>
                    )}
                    <span className="flex" aria-label={`배지 ${done.badges}/3`}>
                      {[0, 1, 2].map((k) => (
                        <Icon key={k} name={k < done.badges ? 'star' : 'star-off'} size={13}
                          className={k < done.badges ? 'text-gold-deep' : 'text-ink-faint'} />
                      ))}
                    </span>
                  </div>
                ) : done ? (
                  <span className="inline-flex items-center gap-1 text-meta font-bold text-stamp-deep">
                    <Icon name="alert" size={12} /> 미제
                  </span>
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
    </DossierLayout>
  )
}
