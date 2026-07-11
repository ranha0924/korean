import { decompose, compose } from '../lib/hangul'
import type { PredictSpec } from '../data/types'
import { JamoPalette } from './JamoPalette'
import { Paper, Kicker } from './ui/Paper'
import { Icon } from './ui/Icon'

interface Props {
  spec: PredictSpec
  lastWrong: number
  onPick: (jamo: string) => void
  onOpenChoices?: () => void
}

/** 편집 음절의 받침을 뺀 몸통 + '?' 표기: 국 → 구? */
function preview(spec: PredictSpec): string {
  return spec.syllables
    .map((s, i) => {
      if (i !== spec.editSyllable) return s
      const { cho, jung } = decompose(s)
      return compose(cho, jung, '') + '?'
    })
    .join('')
}

export function PredictBuilder({ spec, lastWrong, onPick, onOpenChoices }: Props) {
  return (
    <Paper className="p-5">
      <Kicker>발음 추리 — 받침을 조립하라</Kicker>
      <div data-testid="predict-preview" className="mb-3 mt-2 text-center text-5xl font-extrabold tracking-tight text-ink">
        {preview(spec)}
      </div>
      {lastWrong > 0 && (
        <div className="mb-2 text-center text-meta font-semibold text-stamp-deep">
          그 받침이 아닌 것 같아요. ({lastWrong}회 오답)
        </div>
      )}
      <JamoPalette onPick={onPick} />
      {onOpenChoices && (
        <button
          onClick={onOpenChoices}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 border border-gold-deep py-2 text-meta font-semibold text-gold-deep transition hover:bg-gold-deep hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Icon name="search" size={14} /> 용의자 좁히기 — 4지선다 보기 (예측 배지 포기)
        </button>
      )}
    </Paper>
  )
}
