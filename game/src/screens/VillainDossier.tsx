import { RULE_ORDER, RULES, ACCENT_HEX } from '../data/rules'
import { VILLAINS, BOSS, type Villain } from '../data/villains'
import { casesByRule } from '../data/cases'
import { useProgress } from '../store/progress'
import { Kicker } from '../components/ui/Paper'
import { Stamp } from '../components/ui/Stamp'
import { Icon } from '../components/ui/Icon'
import { DossierLayout } from '../components/DossierLayout'

function Mugshot({ v, revealed, size = 'h-24' }: { v: Villain; revealed: boolean; size?: string }) {
  return (
    <div className={`relative ${size} aspect-[3/4] shrink-0 overflow-hidden border border-edge bg-night-800`} style={{ borderRadius: 'var(--radius-sm)' }}>
      <img
        src={v.img}
        alt={revealed ? v.name : '미확인 용의자'}
        decoding="async"
        className={`h-full w-full object-cover object-top ${revealed ? '' : 'brightness-0 opacity-80'}`}
      />
      {!revealed && <span className="absolute inset-0 grid place-items-center text-2xl font-black text-parch-faint">?</span>}
    </div>
  )
}

function VillainCard({ v, clause, accentHex, done, total }: { v: Villain; clause: string; accentHex: string; done: number; total: number }) {
  const seen = done > 0
  const caught = total > 0 && done === total
  return (
    <div className="paper paper-grain relative flex gap-3 p-3" style={{ borderRadius: 'var(--radius-sm)' }}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ background: accentHex, borderTopLeftRadius: 'var(--radius-sm)', borderTopRightRadius: 'var(--radius-sm)' }} />
      <Mugshot v={v} revealed={seen} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-type text-meta font-semibold text-ink-faint">{clause}</div>
            <div className="truncate text-lead font-extrabold text-ink">{seen ? v.name : '미확인 용의자'}</div>
          </div>
          {caught && <Stamp tone="solved" rotate={-6} className="shrink-0 text-xs">검거</Stamp>}
        </div>
        <p className="mt-0.5 text-meta text-ink-soft">{seen ? v.alias : '아직 정체가 드러나지 않았다.'}</p>
        {seen && <p className="mt-1 text-meta leading-snug text-ink-soft">{v.mo}</p>}
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between text-meta text-ink-soft">
            <span>{caught ? '검거 완료' : seen ? '수배 중' : '단서 없음'}</span>
            <b className="font-type text-ink">{done}/{total}</b>
          </div>
          <div className="h-1.5 overflow-hidden bg-ink/15" style={{ borderRadius: 'var(--radius-sm)' }}>
            <div className="h-full" style={{ width: `${total ? (done / total) * 100 : 0}%`, background: accentHex, borderRadius: 'var(--radius-sm)' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function VillainDossier({ onBack }: { onBack: () => void }) {
  const { solved, bossCleared } = useProgress()
  const cap = (ruleId: (typeof RULE_ORDER)[number]) => {
    const cs = casesByRule(ruleId)
    return { done: cs.filter((c) => solved[c.id]?.cleared).length, total: cs.length }
  }
  const caughtCount = RULE_ORDER.filter((r) => { const c = cap(r); return c.total > 0 && c.done === c.total }).length
  const bossUnlocked = caughtCount === RULE_ORDER.length

  return (
    <DossierLayout
      tab="발음 수사대 · 수배 파일"
      onBack={onBack}
      backLabel="사건 지도"
      stamp={<Stamp rotate={-9} className="text-lead">기밀</Stamp>}
    >
      <header>
        <Kicker><Icon name="search" size={14} /> 지명 수배 · WANTED</Kicker>
        <h1 className="mt-2 text-title font-extrabold leading-tight tracking-tight text-ink">수배 파일</h1>
        <p className="mt-1 text-meta text-ink-soft">소리를 어지럽히는 상습범들. 사건을 해결할수록 정체가 드러난다.</p>
        <div className="mt-3 flex items-center justify-between border-y border-dashed border-edge py-2 text-meta text-ink-soft">
          <span className="inline-flex items-center gap-1.5"><Icon name="star" size={14} className="text-gold-deep" /> 검거 완료</span>
          <b className="font-type text-ink">{caughtCount}/{RULE_ORDER.length}</b>
        </div>
      </header>

      <main className="mt-4 grid gap-3 sm:grid-cols-2">
        {RULE_ORDER.map((ruleId) => {
          const { done, total } = cap(ruleId)
          return (
            <VillainCard
              key={ruleId}
              v={VILLAINS[ruleId]}
              clause={RULES[ruleId].clause}
              accentHex={ACCENT_HEX[RULES[ruleId].region.accent]}
              done={done}
              total={total}
            />
          )
        })}
      </main>

      {/* 흑막 */}
      <div className="mt-4 border-t border-dashed border-edge pt-4">
        <div className="paper relative flex gap-4 overflow-hidden p-4" style={{ borderRadius: 'var(--radius-sm)', background: 'var(--color-night-800)' }}>
          <Mugshot v={BOSS} revealed={bossUnlocked} size="h-28" />
          <div className="min-w-0 flex-1 text-parch">
            <div className="flex items-center justify-between gap-2">
              <div className="font-type text-meta font-semibold text-parch-faint">최종 수배 · MASTERMIND</div>
              {bossCleared && <Stamp tone="solved" rotate={-6} className="text-xs">검거</Stamp>}
            </div>
            <div className="text-lead font-extrabold text-parch">{bossUnlocked ? BOSS.name : '흑막 — ???'}</div>
            <p className="mt-1 text-meta text-parch-soft">
              {bossUnlocked
                ? BOSS.mo
                : `모든 사건의 배후. 일곱 상습범을 전부 검거하면 정체가 드러난다. (검거 ${caughtCount}/${RULE_ORDER.length})`}
            </p>
            {bossUnlocked && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-meta font-bold text-gold">
                <Icon name="alert" size={14} /> {bossCleared ? '흑막 검거 완료 — 사건 종결.' : '최종 사건 발생 — 사건 지도에서 대치하라.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </DossierLayout>
  )
}
