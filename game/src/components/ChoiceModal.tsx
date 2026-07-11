import { Paper, Kicker } from './ui/Paper'

export function ChoiceModal({ choices, onPick, onClose }: {
  choices: string[]; onPick: (w: string) => void; onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/80 p-4" role="dialog" aria-label="용의자 좁히기">
      <Paper className="w-full max-w-sm animate-[riseup_.25s_ease-out] p-6">
        <Kicker>용의자 좁히기</Kicker>
        <div className="mb-4 mt-2 text-lead font-bold text-ink">이 중 진짜 발음은?</div>
        <div className="grid grid-cols-2 gap-2">
          {choices.map((w) => (
            <button
              key={w}
              onClick={() => onPick(w)}
              className="min-h-14 border border-edge bg-manila py-3 text-xl font-bold text-ink transition hover:border-stamp-deep hover:bg-stamp hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              [{w}]
            </button>
          ))}
        </div>
        <button onClick={onClose} className="mt-4 w-full text-meta text-ink-faint hover:text-ink-soft">닫기</button>
      </Paper>
    </div>
  )
}
