import cases from '../data/nasalization.json'
import type { CaseData } from '../data/types'
import { useProgress } from '../store/progress'
import { masteryPercent } from '../store/helpers'

export function Home({ onSelect }: { onSelect: (c: CaseData) => void }) {
  const { solved, rule, streak } = useProgress()
  const list = cases as CaseData[]
  const pct = masteryPercent(rule)
  return (
    <div
      className="relative min-h-dvh overflow-hidden bg-navy bg-cover bg-center p-6 text-ivory"
      style={{ backgroundImage: "linear-gradient(rgba(22,35,63,.72), rgba(22,35,63,.88)), url('/bg/office.png')" }}
    >
      <img
        src="/sprites/sori_idle.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-[82dvh] max-w-none object-contain opacity-90 drop-shadow-[0_10px_30px_rgba(0,0,0,.5)] lg:block"
      />
      <header className="relative z-10 mx-auto max-w-2xl">
        <h1 className="font-mono text-3xl font-black tracking-widest text-mustard">발음탐정</h1>
        <p className="mt-1 text-sm text-ivory/60">글자는 거짓말한다. 소리의 증거를 찾아라.</p>
        <div className="mt-4 flex gap-4 text-sm">
          <div>🔥 연속 수사 <b>{streak?.count ?? 0}</b>일</div>
          <div className="flex-1">
            비음화 숙련도(전이 정답률) <b>{pct}%</b>
            <div className="mt-1 h-2 rounded bg-ivory/10"><div className="h-2 rounded bg-teal" style={{ width: `${pct}%` }} /></div>
          </div>
        </div>
      </header>
      <main className="relative z-10 mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 md:grid-cols-3">
        {list.map((c, i) => {
          const done = solved[c.id]
          return (
            <button key={c.id} onClick={() => onSelect(c)}
              className={`group rounded-lg border border-ivory/12 border-l-4 ${done ? 'border-l-teal/70' : 'border-l-mustard/70'} bg-navy/40 p-4 backdrop-blur-sm transition hover:border-l-mustard hover:bg-navy/55 text-left`}>
              <div className="font-mono text-xs text-ivory/50">사건 {String(i + 1).padStart(3, '0')}</div>
              <div className="text-2xl font-black">{c.word}</div>
              <div className="mt-1 text-sm">{done ? `해결 ⭐×${done.badges}` : '미해결'}</div>
            </button>
          )
        })}
      </main>
      <footer className="relative z-10 mx-auto mt-8 max-w-2xl text-center text-xs text-ivory/40">
        비음화 골목 — 표준 발음법 제18항 · ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ
      </footer>
    </div>
  )
}
