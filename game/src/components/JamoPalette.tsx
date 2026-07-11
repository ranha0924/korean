import { JAMO_PALETTE } from '../data/types'

export function JamoPalette({ onPick, disabled }: { onPick: (j: string) => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-1.5">
      {JAMO_PALETTE.map((j) => (
        <button
          key={j}
          aria-label={`자모 ${j}`}
          disabled={disabled}
          onClick={() => onPick(j)}
          className="rounded-lg bg-ivory py-2.5 text-xl font-black text-navy shadow hover:bg-mustard active:scale-95 disabled:opacity-40"
        >
          {j}
        </button>
      ))}
    </div>
  )
}
