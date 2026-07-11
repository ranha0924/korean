import { JamoPalette } from './JamoPalette'

export function DeducePanel({ question, lastWrong, onPick }: {
  question: string; lastWrong: number; onPick: (j: string) => void
}) {
  return (
    <div className="rounded-xl bg-navy/70 p-4 text-ivory backdrop-blur">
      <div className="mb-1 text-xs font-bold tracking-widest text-mustard">범인의 수법 — 규칙 도출</div>
      <p className="mb-3 text-center text-lg font-bold">{question}</p>
      {lastWrong > 0 && <div className="mb-2 text-center text-sm text-casered">단서를 다시 떠올려 봐요.</div>}
      <JamoPalette onPick={onPick} />
    </div>
  )
}
