export function ChoiceModal({ choices, onPick, onClose }: {
  choices: string[]; onPick: (w: string) => void; onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/70 backdrop-blur-sm p-4" role="dialog" aria-label="용의자 좁히기">
      <div className="w-full max-w-sm rounded-2xl bg-ivory p-6 text-navy shadow-2xl ring-1 ring-navy/10">
        <div className="mb-1 text-center text-xs font-bold tracking-widest text-[#9E3D32]">용의자 좁히기</div>
        <div className="mb-3 text-center font-bold">이 중 진짜 발음은?</div>
        <div className="grid grid-cols-2 gap-2">
          {choices.map((w) => (
            <button key={w} onClick={() => onPick(w)} className="min-h-14 rounded-lg border-2 border-navy/20 py-3 text-xl font-bold hover:border-mustard hover:bg-mustard/10">
              [{w}]
            </button>
          ))}
        </div>
        <button onClick={onClose} className="mt-3 w-full text-sm text-navy/60">닫기</button>
      </div>
    </div>
  )
}
