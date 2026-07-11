import type { CaseData } from '../data/types'

interface Props {
  c: CaseData
  badges: { predict: boolean; deduce: boolean; transfer: boolean }
  transferDone: boolean
  onNext: () => void
}

export function VerdictCard({ c, badges, transferDone, onNext }: Props) {
  const badge = (on: boolean, label: string) => (
    <div className={`rounded-lg border-2 px-2 py-1 text-center text-sm font-bold ${on ? 'border-mustard bg-mustard/20 text-mustard' : 'border-navy/25 text-navy/45'}`}>
      {on ? '⭐' : '☆'} {label}
    </div>
  )
  return (
    <div className="rounded-xl bg-ivory p-5 text-navy shadow-2xl">
      <div className="mb-2 text-center text-xs font-black tracking-[0.3em] text-casered">사 건 판 결</div>
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between"><dt className="font-bold">표준 발음</dt><dd className="text-lg font-black">{c.display}</dd></div>
        <div className="flex justify-between"><dt className="font-bold">범인</dt><dd>{c.ruleName} <span className="text-navy/70">({c.clause})</span></dd></div>
        <div className="flex justify-between"><dt className="font-bold">변화</dt><dd className="font-bold text-casered">{c.change}</dd></div>
        <div><dt className="font-bold">이유</dt><dd className="text-navy/80">{c.reason}</dd></div>
      </dl>
      <div className="my-3 rotate-[-2deg] rounded border-4 border-double border-casered p-2 text-center font-black text-casered">
        {c.formula}
      </div>
      {!transferDone && <div className="mb-2 rounded bg-casered/10 p-2 text-center text-sm font-bold text-casered">⚠ 미제 사건 — 새 단어 적용(전이)에 실패했어요. 재수사가 필요해요.</div>}
      <div className="mb-3 grid grid-cols-3 gap-2">
        {badge(badges.predict, '예측')}{badge(badges.deduce, '도출')}{badge(badges.transfer, '전이')}
      </div>
      <button onClick={onNext} className="w-full min-h-11 rounded-lg bg-navy py-2 font-bold text-ivory hover:bg-teal">
        수사 본부로
      </button>
    </div>
  )
}
