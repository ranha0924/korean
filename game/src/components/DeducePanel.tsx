import { JamoPalette } from './JamoPalette'
import { Paper, Kicker } from './ui/Paper'

export function DeducePanel({ question, lastWrong, onPick, palette }: {
  question: string; lastWrong: number; onPick: (j: string) => void; palette?: readonly string[]
}) {
  return (
    <Paper className="p-5">
      <Kicker>범인의 수법 — 규칙 도출</Kicker>
      <p className="mb-3 mt-2 text-center text-lead font-bold text-ink">{question}</p>
      {lastWrong > 0 && (
        <div className="mb-2 text-center text-meta font-semibold text-stamp-deep">단서를 다시 떠올려 봐요.</div>
      )}
      <JamoPalette onPick={onPick} keys={palette} />
    </Paper>
  )
}
