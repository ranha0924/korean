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
  palette?: readonly string[]
}

/** 채워야 할 자리를 나타내는 물음표 슬롯 */
function Slot() {
  return (
    <span
      className="mx-0.5 inline-flex items-center justify-center border-2 border-dashed border-stamp-deep px-1.5 align-baseline text-stamp-deep"
      style={{ borderRadius: 'var(--radius-sm)' }}
    >
      ?
    </span>
  )
}

/** 미리보기: 편집 자리(받침/첫소리)를 슬롯으로 비우고, 구개음화면 앞받침 탈락도 보여준다. */
function Preview({ spec }: { spec: PredictSpec }) {
  const role = spec.role ?? 'jong'
  return (
    <>
      {spec.syllables.map((s, i) => {
        const { cho, jung, jong } = decompose(s)
        if (i === spec.editSyllable) {
          return role === 'cho' ? (
            <span key={i}>
              <Slot />
              <span className="text-ink-soft">{jung}{jong}</span>
            </span>
          ) : (
            <span key={i}>
              {compose(cho, jung, '')}
              <Slot />
            </span>
          )
        }
        if (spec.drop === i) {
          // 구개음화 앞받침 이동: 받침이 흐릿하게 사라짐(취소선은 ㄷ↔ㅌ 혼동이라 미사용)
          return (
            <span key={i} className="relative">
              {compose(cho, jung, '')}
              <span className="text-ink-faint opacity-40">{jong}</span>
            </span>
          )
        }
        return <span key={i}>{s}</span>
      })}
    </>
  )
}

export function PredictBuilder({ spec, lastWrong, onPick, onOpenChoices, palette }: Props) {
  return (
    <Paper className="p-5">
      <Kicker>발음 추리 — 바뀌는 소리를 조립하라</Kicker>
      <div data-testid="predict-preview" className="mb-3 mt-2 text-center text-5xl font-extrabold tracking-tight text-ink">
        <Preview spec={spec} />
      </div>
      {lastWrong > 0 && (
        <div className="mb-2 text-center text-meta font-semibold text-stamp-deep">
          그 소리가 아닌 것 같아요. ({lastWrong}회 오답)
        </div>
      )}
      <JamoPalette onPick={onPick} keys={palette} />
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
