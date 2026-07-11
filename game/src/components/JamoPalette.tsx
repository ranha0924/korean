import { JAMO_PALETTE } from '../data/types'

export function JamoPalette({
  onPick,
  disabled,
  keys = JAMO_PALETTE,
}: {
  onPick: (j: string) => void
  disabled?: boolean
  keys?: readonly string[]
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-1.5">
      {keys.map((j) => (
        <button
          key={j}
          aria-label={`자모 ${j}`}
          disabled={disabled}
          onClick={() => onPick(j)}
          className="min-h-11 bg-night-700 py-2.5 text-xl font-bold text-parch shadow-[0_2px_0_var(--color-night-900)] transition hover:bg-night-600 active:translate-y-px active:shadow-none disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          {j}
        </button>
      ))}
    </div>
  )
}
