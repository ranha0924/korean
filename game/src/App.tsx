import { useState } from 'react'
import type { CaseData } from './data/types'
import { Home } from './screens/Home'
import { CasePlay } from './screens/CasePlay'

export default function App() {
  const [current, setCurrent] = useState<CaseData | null>(null)
  return current
    ? <CasePlay key={current.id} c={current} onExit={() => setCurrent(null)} />
    : <Home onSelect={setCurrent} />
}
