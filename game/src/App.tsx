import { useEffect, useState } from 'react'
import type { CaseData, RuleId } from './data/types'
import { useProgress } from './store/progress'
import { CaseMap } from './screens/CaseMap'
import { Region } from './screens/Region'
import { Archive } from './screens/Archive'
import { CasePlay } from './screens/CasePlay'
import { NameEntry } from './screens/NameEntry'
import { VillainDossier } from './screens/VillainDossier'
import { BossShowdown } from './screens/BossShowdown'

type View =
  | { screen: 'map' }
  | { screen: 'region'; ruleId: RuleId }
  | { screen: 'archive' }
  | { screen: 'villains' }
  | { screen: 'boss' }
  | { screen: 'case'; c: CaseData; from: 'region' | 'archive' }

export default function App() {
  const playerName = useProgress((p) => p.playerName)
  const [view, setView] = useState<View>({ screen: 'map' })

  // 캐릭터 스프라이트 프리로드 — 앱 시작(인사 발령·지도) 때 미리 받아 첫 사건에서 강 반장/소리 즉시 표시
  useEffect(() => {
    for (const who of ['sori', 'chief'] as const)
      for (const s of ['idle', 'thinking', 'smile', 'frown'] as const) {
        const img = new Image()
        img.src = `/sprites/${who}_${s}.webp`
      }
  }, [])

  // 첫 실행 — 팀장 이름을 받기 전엔 인사 발령 화면
  if (!playerName) return <NameEntry />

  if (view.screen === 'case') {
    const onExit =
      view.from === 'archive'
        ? () => setView({ screen: 'archive' })
        : () => setView({ screen: 'region', ruleId: view.c.ruleId })
    return <CasePlay key={view.c.id} c={view.c} onExit={onExit} />
  }
  if (view.screen === 'region') {
    return (
      <Region
        ruleId={view.ruleId}
        onOpen={(c) => setView({ screen: 'case', c, from: 'region' })}
        onBack={() => setView({ screen: 'map' })}
      />
    )
  }
  if (view.screen === 'archive') {
    return (
      <Archive
        onOpen={(c) => setView({ screen: 'case', c, from: 'archive' })}
        onBack={() => setView({ screen: 'map' })}
      />
    )
  }
  if (view.screen === 'villains') {
    return <VillainDossier onBack={() => setView({ screen: 'map' })} />
  }
  if (view.screen === 'boss') {
    return <BossShowdown onExit={() => setView({ screen: 'map' })} />
  }
  return (
    <CaseMap
      onEnterRegion={(ruleId) => setView({ screen: 'region', ruleId })}
      onArchive={() => setView({ screen: 'archive' })}
      onVillains={() => setView({ screen: 'villains' })}
      onBoss={() => setView({ screen: 'boss' })}
    />
  )
}
