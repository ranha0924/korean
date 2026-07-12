import { useEffect, useState } from 'react'
import type { CaseData } from '../data/types'
import { speechSupported } from '../lib/speech'
import { GRADE_META, type Grade } from '../store/helpers'
import { Paper, Kicker } from './ui/Paper'
import { Icon } from './ui/Icon'
import { SpeakButton } from './ui/SpeakButton'

interface Props {
  c: CaseData
  badges: { predict: boolean; deduce: boolean; transfer: boolean }
  grade: Grade
  seconds?: number
  transferDone: boolean
  onNext: () => void
}

export function VerdictCard({ c, badges, grade, seconds, transferDone, onNext }: Props) {
  const [canSpeak, setCanSpeak] = useState(false)
  useEffect(() => setCanSpeak(speechSupported()), [])
  const g = GRADE_META[grade]

  const badge = (on: boolean, label: string) => (
    <div
      className={`flex items-center justify-center gap-1 border px-2 py-1 text-meta font-bold ${on ? 'border-gold-deep text-gold-deep' : 'border-edge text-ink-faint'}`}
      style={{ borderRadius: 'var(--radius-sm)' }}
    >
      <Icon name={on ? 'star' : 'star-off'} size={13} /> {label}
    </div>
  )
  return (
    <Paper className="relative overflow-hidden p-5 text-ink">
      {/* 사건 평점 도장 */}
      <div className="pointer-events-none absolute right-3 top-3 flex flex-col items-center">
        <div
          className={`stamp-slam flex h-16 w-16 items-center justify-center border-4 bg-paper text-4xl font-black ${g.ring} ${g.text}`}
          style={{ borderRadius: '999px' }}
        >
          {grade}
        </div>
        <span className={`mt-1 text-xs font-extrabold ${g.text}`}>{g.label}</span>
      </div>

      <Kicker>판결문 · VERDICT</Kicker>
      <dl className="mt-3 space-y-1.5 text-sm">
        <div className="flex justify-between gap-3 pr-24"><dt className="font-bold text-ink-soft">표준 발음</dt><dd className="text-lg font-extrabold text-ink">{c.display}</dd></div>
        <div className="flex justify-between gap-3"><dt className="font-bold text-ink-soft">범인</dt><dd className="text-right">{c.ruleName} <span className="text-ink-faint">({c.clause})</span></dd></div>
        <div className="flex justify-between gap-3"><dt className="font-bold text-ink-soft">변화</dt><dd className="font-bold text-stamp-deep">{c.change}</dd></div>
        <div><dt className="font-bold text-ink-soft">이유</dt><dd className="mt-0.5 text-ink-soft">{c.reason}</dd></div>
      </dl>

      {canSpeak && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-edge pt-3">
          <span className="inline-flex items-center gap-1 text-meta font-bold text-ink-soft">
            <Icon name="volume" size={13} /> 듣고 비교
          </span>
          <SpeakButton text={c.word} mode="citation" label="글자대로" />
          <Icon name="chevron" size={13} className="-rotate-90 text-ink-faint" />
          <SpeakButton text={c.answer} mode="connected" label="실제 발음" tone="accent" />
        </div>
      )}

      <div
        className="my-3 rotate-[-1.5deg] border-2 border-double border-stamp p-2 text-center font-extrabold tracking-tight text-stamp"
        style={{ borderRadius: 'var(--radius-sm)' }}
      >
        {c.formula}
      </div>

      {!transferDone && (
        <div
          className="mb-2 flex items-center gap-1.5 bg-stamp/12 p-2 text-meta font-bold text-stamp-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Icon name="alert" size={15} /> 미제 사건 — 새 단어 적용(전이)에 실패했어요. 재수사가 필요해요.
        </div>
      )}

      {seconds ? (
        <div className="mb-2 text-center font-type text-meta text-ink-faint">수사 시간 {seconds}초</div>
      ) : null}

      <div className="mb-3 grid grid-cols-3 gap-2">
        {badge(badges.predict, '예측')}{badge(badges.deduce, '도출')}{badge(badges.transfer, '전이')}
      </div>

      <button
        onClick={onNext}
        className="min-h-11 w-full bg-night-800 py-2.5 font-bold text-parch transition hover:bg-solved-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        style={{ borderRadius: 'var(--radius-sm)' }}
      >
        수사 본부로
      </button>
    </Paper>
  )
}
