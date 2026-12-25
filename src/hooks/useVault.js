import { useEffect, useMemo, useState } from 'react'
import { build } from '../components/likes/scene'
import { useLang } from '../i18n/context'

let loaded = null

// The vault graph, fetched once and turned into the scene of components/likes/scene.js.
// Null until it is there; the text around it tells the story without it.
export default function useVault() {
  const { c: { likes, agentGroups } } = useLang()
  const [vault, setVault] = useState(loaded)
  useEffect(() => {
    if (loaded) return undefined
    let on = true
    import('../data/vault3d.json').then((m) => { loaded = m.default; if (on) setVault(loaded) }).catch(() => {})
    return () => { on = false }
  }, [])
  return useMemo(() => vault && { ...build(vault, agentGroups), names: likes.sensors }, [vault, agentGroups, likes])
}
