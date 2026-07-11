import { decompose } from '../lib/hangul'
import type { CaseData } from '../data/types'
import { Paper, Kicker } from './ui/Paper'
import { Icon } from './ui/Icon'

type Role = 'cho' | 'jong' | 'jung'

interface Props {
  word: string
  found: { target: boolean; trigger: boolean }
  evidence: CaseData['evidence']
  onTap: (syllable: number, role: Role, jamo: string) => void
}

export function WordInspect({ word, found, evidence, onTap }: Props) {
  const syllables = [...word]
  const bothFound = found.target && found.trigger
  const jungIsTrigger = evidence.triggerRole === 'jung'

  const isFound = (i: number, role: Role, jamo: string) =>
    (role === 'jong' && i === evidence.targetSyllable && jamo === evidence.targetJamo && found.target) ||
    (role !== 'jong' && role === (evidence.triggerRole ?? 'cho') && i === evidence.triggerSyllable && jamo === evidence.triggerJamo && found.trigger)

  const chipClass =
    'border border-edge bg-manila px-2 py-1 text-lg font-bold text-ink transition hover:border-ink-soft data-[found=true]:border-stamp-deep data-[found=true]:bg-stamp data-[found=true]:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep'

  return (
    <Paper className="p-5">
      <Kicker><Icon name="search" size={13} /> 사건 현장 — 수상한 소리를 눌러라</Kicker>
      <div className="mt-3 flex justify-center gap-6">
        {syllables.map((syl, i) => {
          const { cho, jung, jong } = decompose(syl)
          return (
            <div key={i} className="text-center">
              <div className="text-6xl font-extrabold leading-none text-ink">{syl}</div>
              <div className="mt-2 flex items-end justify-center gap-1">
                {/* 첫소리 */}
                <button
                  aria-label={`${syl} 첫소리 ${cho}`}
                  data-found={String(isFound(i, 'cho', cho))}
                  onClick={() => onTap(i, 'cho', cho)}
                  className={chipClass}
                  style={{ borderRadius: 'var(--radius-sm)' }}
                >
                  {cho}
                </button>
                {/* 가운뎃소리(모음) — 구개음화 단서일 때만 버튼 */}
                {jungIsTrigger ? (
                  <button
                    aria-label={`${syl} 모음 ${jung}`}
                    data-found={String(isFound(i, 'jung', jung))}
                    onClick={() => onTap(i, 'jung', jung)}
                    className={chipClass}
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    {jung}
                  </button>
                ) : (
                  <span className="px-1 pb-1 text-base text-ink-faint">{jung}</span>
                )}
                {/* 받침 */}
                {jong && (
                  <button
                    aria-label={`${syl} 받침 ${jong}`}
                    data-found={String(isFound(i, 'jong', jong))}
                    onClick={() => onTap(i, 'jong', jong)}
                    className={chipClass}
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    {jong}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {bothFound && (
        <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-dashed border-stamp-deep pt-3 text-meta font-bold text-stamp-deep">
          <Icon name="search" size={14} /> 결정적 단서 — 받침 {evidence.targetJamo} 뒤에 {evidence.triggerJamo}
        </div>
      )}
    </Paper>
  )
}
