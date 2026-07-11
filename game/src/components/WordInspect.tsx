import { decompose } from '../lib/hangul'
import type { CaseData } from '../data/types'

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
    <div className="relative rounded-xl bg-ivory p-5 text-navy shadow-lg">
      <div className="mb-1 text-xs font-bold tracking-widest text-[#9E3D32]">사건 현장</div>
      <div className="flex justify-center gap-6">
        {syllables.map((syl, i) => {
          const { cho, jung, jong } = decompose(syl)
          const chips: Array<{ role: 'cho' | 'jong'; jamo: string; label: string } | null> = [
            { role: 'cho', jamo: cho, label: `${syl} 첫소리 ${cho}` },
            null, // 중성은 버튼 아님
            jong ? { role: 'jong', jamo: jong, label: `${syl} 받침 ${jong}` } : null,
          ]
          return (
            <div key={i} className="text-center">
              <div className="text-6xl font-black">{syl}</div>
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
                      className="rounded-md border-2 border-navy/30 px-2 py-1 text-lg font-bold data-[found=true]:border-casered data-[found=true]:bg-casered data-[found=true]:text-ivory"
                    >
                      {chip.jamo}
                    </button>
                  ) : (
                    <span key={k} className="px-1 text-base text-navy/35 self-end pb-1">{jung}</span>
                  ),
                )}
              </div>
            </div>
          )
        })}
      </div>
      {bothFound && (
        <div className="mt-4 border-t-2 border-dashed border-casered pt-2 text-center text-sm font-bold text-[#9E3D32]">
          🔍 결정적 단서 — 받침 {evidence.targetJamo} 뒤에 비음 {evidence.triggerJamo}
        </div>
      )}
    </div>
  )
}
