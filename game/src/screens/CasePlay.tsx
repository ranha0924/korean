import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { CaseData, Character, Sprite } from '../data/types'
import { flowReducer, initialFlow, type FlowAction } from '../store/caseFlow'
import { defaultScenes, reactionsFor, chiefVerdict } from '../data/scenes'
import { RULES } from '../data/rules'
import { useProgress } from '../store/progress'
import { earnedBadges, gradeFor } from '../store/helpers'
import { SpriteStage } from '../components/SpriteStage'
import { DialogueBox } from '../components/DialogueBox'
import { WordInspect } from '../components/WordInspect'
import { PredictBuilder } from '../components/PredictBuilder'
import { ChoiceModal } from '../components/ChoiceModal'
import { DeducePanel } from '../components/DeducePanel'
import { VerdictCard } from '../components/VerdictCard'
import { Icon } from '../components/ui/Icon'
import { Tag } from '../components/ui/Tag'
import { blip, buzz, stamp } from '../lib/audio'

export function CasePlay({ c, onExit }: { c: CaseData; onExit: () => void }) {
  const [s, rawDispatch] = useReducer((st: ReturnType<typeof initialFlow>, a: FlowAction) => flowReducer(st, a, c), undefined, initialFlow)
  const [sprite, setSprite] = useState<Sprite>('idle')
  const [character, setCharacter] = useState<Character>('sori')
  const [showChoices, setShowChoices] = useState(false)
  const [recorded, setRecorded] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const startAt = useRef(Date.now())
  const recordCase = useProgress((p) => p.recordCase)

  const rule = RULES[c.ruleId]
  const transfer = c.transferWords[0]
  const scenes = useMemo(() => defaultScenes(c, transfer.word), [c, transfer.word])
  const reactions = useMemo(() => reactionsFor(c), [c])

  // 소리·강 반장 스프라이트를 사건 진입 시 미리 로드 — 화자·표정 전환 시 깜빡임·지연 방지
  useEffect(() => {
    for (const who of ['sori', 'chief'] as const)
      for (const s of ['idle', 'thinking', 'smile', 'frown'] as const) {
        const img = new Image()
        img.src = `/sprites/${who}_${s}.webp`
      }
  }, [])

  function dispatch(a: FlowAction) {
    const before = s.phase
    const after = flowReducer(s, a, c)
    // 효과음: 오답 카운터 증가(반복 오답·전이 실패 포함)=buzz, 판결 도달=stamp, 국면 전진=blip
    const wrongBefore = s.predictWrong + s.deduceWrong + s.transferWrong
    const wrongAfter = after.predictWrong + after.deduceWrong + after.transferWrong
    if (wrongAfter > wrongBefore) buzz()
    else if (after.phase === 'verdict' && before !== 'verdict') stamp()
    else if (after.phase !== before) blip()
    rawDispatch(a)
  }

  const badges = earnedBadges({
    usedChoices: s.usedChoices,
    deduceFirstTry: s.deduceWrong === 0,
    transferFirstTry: s.transferDone && s.transferWrong === 0,
  })
  const wrong = s.predictWrong + s.deduceWrong + s.transferWrong
  const grade = gradeFor({ ...badges, wrong, cleared: s.transferDone })

  // 판결 도달 시 1회 기록 + 표정 마무리(해결=웃음, 미제=찡그림) — 렌더 중 side effect 금지, effect에서만
  useEffect(() => {
    if (s.phase !== 'verdict') return
    setSprite(s.transferDone ? 'smile' : 'frown')
    if (recorded) return
    setRecorded(true)
    setSeconds(Math.round((Date.now() - startAt.current) / 1000))
    const n = Number(badges.predict) + Number(badges.deduce) + Number(badges.transfer)
    recordCase(c.id, c.ruleId, n, s.transferDone, grade, { attempts: 1, correct: s.transferDone ? 1 : 0 }, new Date().toISOString().slice(0, 10))
  }, [s.phase, recorded]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SpriteStage sprite={sprite} character={character} bg={rule.region.bg} accent={rule.region.accent}>
      {/* 상단 바 — 페이퍼 탭 */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3 md:px-7 md:py-4">
        <button
          onClick={onExit}
          className="inline-flex items-center gap-1.5 border border-edge bg-manila px-3 py-1.5 text-meta font-semibold text-ink transition hover:bg-manila-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Icon name="back" size={15} /> 수사 본부
        </button>
        <Tag tone="dark">CASE {c.id.split('-').pop()}</Tag>
      </header>

      {/* 퍼즐 무대 — 우측 정렬, 하단 대화 바 위 */}
      <div className="absolute inset-0 z-10 flex items-start justify-center overflow-y-auto px-4 pb-[33dvh] pt-20 md:items-center md:justify-end md:px-0 md:pr-[7vw]">
        <div key={s.phase} className="w-full max-w-md space-y-3 animate-[riseup_.3s_ease-out]">
          {(s.phase === 'inspect' || s.phase === 'predict' || s.phase === 'deduce') && (
            <WordInspect word={c.word} found={s.found} evidence={c.evidence}
              onTap={(syllable, role, jamo) => dispatch({ type: 'TAP_JAMO', syllable, role, jamo })} />
          )}
          {s.phase === 'predict' && (
            <PredictBuilder spec={c.predict} lastWrong={s.predictWrong} palette={rule.palette}
              onPick={(jamo) => dispatch({ type: 'PREDICT_PICK', jamo })}
              onOpenChoices={() => { dispatch({ type: 'OPEN_CHOICES' }); setShowChoices(true) }} />
          )}
          {s.phase === 'deduce' && (
            <DeducePanel question={c.deduce.question} lastWrong={s.deduceWrong} palette={rule.palette}
              onPick={(jamo) => dispatch({ type: 'DEDUCE_PICK', jamo })} />
          )}
          {s.phase === 'transfer' && (
            <PredictBuilder spec={transfer.predict} lastWrong={0} palette={rule.palette}
              onPick={(jamo) => dispatch({ type: 'TRANSFER_PICK', jamo })} />
          )}
          {s.phase === 'verdict' && (
            <VerdictCard c={c} badges={badges} grade={grade} seconds={seconds} transferDone={s.transferDone} onNext={onExit} />
          )}
        </div>
      </div>

      {/* 대화 바 — 하단 풀폭. 한 번에 정확히 1개: 리액션 우선, 없으면 국면 안내. key로 리마운트 리셋. */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-3 pb-3 md:px-6 md:pb-5">
        {s.reaction && s.phase !== 'verdict' ? (
          <DialogueBox
            key={`r-${s.reaction}-${s.predictWrong + s.deduceWrong + s.transferWrong}`}
            lines={[reactions[s.reaction]]} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : s.phase === 'intro' ? (
          <DialogueBox key="intro" lines={scenes.intro} onSpriteChange={setSprite} onCharChange={setCharacter}
            onAllDone={() => dispatch({ type: 'DIALOGUE_DONE' })} />
        ) : s.phase === 'inspect' ? (
          <DialogueBox key="inspecthint" lines={scenes.inspectHint} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : s.phase === 'predict' ? (
          <DialogueBox key="inspect" lines={scenes.inspect} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : s.phase === 'deduce' ? (
          <DialogueBox key="deduce" lines={scenes.deduce} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : s.phase === 'transfer' ? (
          <DialogueBox key="transfer" lines={scenes.transfer} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : s.phase === 'verdict' ? (
          <DialogueBox key="verdict-chief" lines={[chiefVerdict(s.transferDone)]} onSpriteChange={setSprite} onCharChange={setCharacter} onAllDone={() => {}} />
        ) : null}
      </div>

      {showChoices && (
        <ChoiceModal choices={c.choices}
          onPick={(word) => { setShowChoices(false); dispatch({ type: 'CHOICE_PICK', word }) }}
          onClose={() => setShowChoices(false)} />
      )}
    </SpriteStage>
  )
}
