import { decompose, compose } from '../lib/hangul'
import type { PredictSpec } from '../data/types'
import { JamoPalette } from './JamoPalette'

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
    <div className="rounded-xl border border-mustard/30 bg-navy/70 p-5 text-ivory ring-1 ring-inset ring-white/10 backdrop-blur">
      <div className="mb-1 text-xs font-bold tracking-widest text-mustard">발음 추리 — 받침을 조립하라</div>
      <div data-testid="predict-preview" className="mb-3 text-center text-5xl font-black tracking-wider">
        {preview(spec)}
      </div>
      {lastWrong > 0 && <div className="mb-2 text-center text-sm text-[#EDA79B] font-medium">그 받침이 아닌 것 같아요. ({lastWrong}회 오답)</div>}
      <JamoPalette onPick={onPick} />
      {onOpenChoices && (
        <button onClick={onOpenChoices} className="mt-3 w-full rounded-lg border border-mustard/50 py-1.5 text-sm text-mustard">
          🔎 용의자 좁히기 — 4지선다 보기 (예측 배지 포기)
        </button>
      )}
    </div>
  )
}
