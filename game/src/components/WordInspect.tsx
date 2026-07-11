import { decompose } from '../lib/hangul'
import type { CaseData } from '../data/types'
import { Paper, Kicker } from './ui/Paper'
import { Icon } from './ui/Icon'

interface Props {
  word: string
  found: { target: boolean; trigger: boolean }
  evidence: CaseData['evidence']
  onTap: (syllable: number, role: 'cho' | 'jong', jamo: string) => void
}

export function WordInspect({ word, found, evidence, onTap }: Props) {
  const syllables = [...word]
  const bothFound = found.target && found.trigger
  return (
    <Paper className="p-5">
      <Kicker><Icon name="search" size={13} /> 사건 현장 — 수상한 소리를 눌러라</Kicker>
      <div className="mt-3 flex justify-center gap-6">
        {syllables.map((syl, i) => {
          const { cho, jung, jong } = decompose(syl)
          const chips: Array<{ role: 'cho' | 'jong'; jamo: string; label: string } | null> = [
            { role: 'cho', jamo: cho, label: `${syl} 첫소리 ${cho}` },
            null, // 중성은 버튼 아님
            jong ? { role: 'jong', jamo: jong, label: `${syl} 받침 ${jong}` } : null,
          ]
          return (
            <div key={i} className="text-center">
              <div className="text-6xl font-extrabold leading-none text-ink">{syl}</div>
              <div className="mt-2 flex justify-center gap-1">
                {chips.map((chip, k) =>
                  chip ? (
                    <button
                      key={k}
                      aria-label={chip.label}
                      data-found={String(
                        (chip.role === 'jong' && i === evidence.targetSyllable && chip.jamo === evidence.targetJamo && found.target) ||
                        (chip.role === 'cho' && i === evidence.triggerSyllable && chip.jamo === evidence.triggerJamo && found.trigger),
                      )}
                      onClick={() => onTap(i, chip.role, chip.jamo)}
                      className="border border-edge bg-manila px-2 py-1 text-lg font-bold text-ink transition hover:border-ink-soft data-[found=true]:border-stamp-deep data-[found=true]:bg-stamp data-[found=true]:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                    >
                      {chip.jamo}
                    </button>
                  ) : (
                    <span key={k} className="self-end px-1 pb-1 text-base text-ink-faint">{jung}</span>
                  ),
                )}
              </div>
            </div>
          )
        })}
      </div>
      {bothFound && (
        <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-dashed border-stamp-deep pt-3 text-meta font-bold text-stamp-deep">
          <Icon name="search" size={14} /> 결정적 단서 — 받침 {evidence.targetJamo} 뒤에 비음 {evidence.triggerJamo}
        </div>
      )}
    </Paper>
  )
}
