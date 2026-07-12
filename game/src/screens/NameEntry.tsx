import { useState } from 'react'
import { useProgress } from '../store/progress'
import { DossierLayout } from '../components/DossierLayout'
import { Kicker } from '../components/ui/Paper'
import { Icon } from '../components/ui/Icon'

/** 첫 실행 인사 발령 — 플레이어(팀장) 이름 입력 */
export function NameEntry() {
  const setPlayerName = useProgress((p) => p.setPlayerName)
  const [name, setName] = useState('')

  const submit = () => {
    const n = name.trim()
    if (n) setPlayerName(n)
  }

  return (
    <DossierLayout tab="발음 수사대 · 인사 발령" stamp={<span className="stamp text-lead">긴급</span>}>
      <header>
        <Kicker><Icon name="file" size={14} /> 인사 발령 통지서</Kicker>
        <h1 className="mt-2 text-title font-extrabold leading-tight tracking-tight text-ink">
          발음 수사대에 오신 것을 환영합니다
        </h1>
        <p className="mt-2 text-ink-soft">
          오늘부터 당신은 이 수사대의 <b className="text-ink">탐정</b>입니다.
          강 반장의 지시를 받아, 글자 뒤에 숨은 소리의 진실을 파헤쳐 주세요. 먼저, 성함을 남겨 주세요.
        </p>
      </header>

      <form
        onSubmit={(e) => { e.preventDefault(); submit() }}
        className="mt-6 border-t border-dashed border-edge pt-5"
      >
        <label htmlFor="pc-name" className="kicker">탐정 성명</label>
        <input
          id="pc-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={12}
          autoFocus
          autoComplete="off"
          placeholder="이름을 입력하세요"
          className="mt-2 w-full border border-edge bg-paper px-4 py-3 text-lead font-bold text-ink placeholder:font-normal placeholder:text-ink-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep"
          style={{ borderRadius: 'var(--radius-sm)' }}
        />
        <p className="mt-1.5 text-meta text-ink-faint">조수 ‘소리’가 당신을 이 이름으로 부릅니다. 최대 12자.</p>
        <button
          type="submit"
          disabled={!name.trim()}
          className="mt-4 min-h-11 w-full bg-night-800 py-3 font-bold text-parch transition hover:bg-solved-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-40"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          수사대 입성
        </button>
      </form>
    </DossierLayout>
  )
}
