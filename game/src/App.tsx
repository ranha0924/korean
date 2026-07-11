import { useState } from 'react'
import type { CaseData, RuleId } from './data/types'
import { CaseMap } from './screens/CaseMap'
import { Region } from './screens/Region'
import { Archive } from './screens/Archive'
import { CasePlay } from './screens/CasePlay'

type View =
  | { screen: 'map' }
  | { screen: 'region'; ruleId: RuleId }
  | { screen: 'archive' }
  | { screen: 'case'; c: CaseData; from: 'region' | 'archive' }

export default function App() {
  const [view, setView] = useState<View>({ screen: 'map' })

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
  return (
    <CaseMap
      onEnterRegion={(ruleId) => setView({ screen: 'region', ruleId })}
      onArchive={() => setView({ screen: 'archive' })}
    />
  )
}
