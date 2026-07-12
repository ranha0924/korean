import { useState } from 'react'
import { ALL_CASES } from '../data/cases'
import { BOSS } from '../data/villains'
import { useProgress } from '../store/progress'
import { CasePlay } from './CasePlay'
import type { CaseData } from '../data/types'

const byWord = (w: string): CaseData => ALL_CASES.find((c) => c.word === w)!
/** 3연속 대치 — 격음화·유음화·된소리 대표 사건 */
const GAUNTLET: CaseData[] = ['국화', '칼날', '걱정'].map(byWord)

export function BossShowdown({ onExit }: { onExit: () => void }) {
  const playerName = useProgress((p) => p.playerName)
  const clearBoss = useProgress((p) => p.clearBoss)
  const [phase, setPhase] = useState<'intro' | 'battle' | 'win'>('intro')
  const [round, setRound] = useState(0)

  if (phase === 'battle') {
    const c = GAUNTLET[round]
    return (
      <CasePlay
        key={c.id}
        c={c}
        onExit={() => {
          if (round + 1 < GAUNTLET.length) setRound(round + 1)
          else {
            clearBoss()
            setPhase('win')
          }
        }}
      />
    )
  }

  const win = phase === 'win'
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-night-900 px-4 text-parch">
      <div className="absolute inset-0 film-grain" />
      <div className="absolute inset-0 vignette" />
      <div className="relative z-10 w-full max-w-lg animate-[fadein_.5s_ease-out] text-center">
        <img
          src={BOSS.img}
          alt={BOSS.name}
          decoding="async"
          className="mx-auto mb-5 h-56 w-auto border-2 border-night-600 object-contain drop-shadow-[0_0_40px_rgba(34,211,238,.3)]"
          style={{ borderRadius: 'var(--radius)' }}
        />
        {win ? (
          <>
            <div className="stamp stamp-solved stamp-slam mx-auto mb-3 text-title">검거</div>
            <h1 className="text-display font-black text-parch">사건 종결</h1>
            <p className="mt-3 leading-relaxed text-parch-soft">
              {playerName ? `${playerName} 팀장님, ` : ''}마침내 ‘소리 도둑’을 붙잡았습니다.
              글자 뒤에 숨어 소리를 훔치던 모든 사건의 배후가, 당신의 손에 검거됐어요.
            </p>
          </>
        ) : (
          <>
            <div className="kicker kicker-ondark justify-center">최종 사건 · MASTERMIND</div>
            <h1 className="mt-2 text-display font-black text-parch">소리 도둑</h1>
            <p className="mt-3 leading-relaxed text-parch-soft">
              “흠…. 여기까지 오다니. 하지만 내 세 개의 자물쇠를 풀 수 있을까?
              세 가지 수법, 연속으로 간다. 각오는 됐나?”
            </p>
            <div className="mt-4 font-type text-meta text-parch-faint">3연속 대치 — {GAUNTLET.map((c) => c.word).join(' · ')}</div>
          </>
        )}
        <button
          onClick={() => (win ? onExit() : setPhase('battle'))}
          className="mt-6 min-h-11 w-full bg-gold py-3 font-black text-navy transition hover:bg-gold-deep hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          {win ? '수사 본부로' : '대치 시작'}
        </button>
      </div>
    </div>
  )
}
