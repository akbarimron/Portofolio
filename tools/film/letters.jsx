import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { word } from './sea-shots'

// Letters as tall as houses that stand in the water. Each one is a stack of cut-outs, which gives it
// a real side when the camera moves past.
const WORD = 'ARAGONICA', H = 512, DEPTH = 9
function letter(ch) {
  const c = document.createElement('canvas'), x = c.getContext('2d')
  x.font = `900 ${H}px "Outfit Variable"`
  const m = x.measureText(ch), w = Math.ceil(m.actualBoundingBoxRight + m.actualBoundingBoxLeft) + 16
  c.width = w; c.height = Math.ceil(H * 0.76)
  x.font = `900 ${H}px "Outfit Variable"`; x.fillStyle = '#fff'; x.fillText(ch, m.actualBoundingBoxLeft + 8, H * 0.73)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true
  return { t, w: w / H, h: c.height / H, adv: m.width / H }
}

export function Letters({ now }) {
  const parts = useMemo(() => {
    let at = 0
    const list = [...WORD].map((ch) => { const l = letter(ch); l.x = at + l.adv / 2; at += l.adv - 0.035; return l })
    list.forEach((l) => { l.x -= at / 2 })
    const face = new THREE.Color('#e4480f'), side = new THREE.Color('#8f2704')
    return list.map((l) => {
      const g = new THREE.Group(), geo = new THREE.PlaneGeometry(l.w, l.h).translate(l.x, l.h / 2, 0)
      for (let i = 0; i < DEPTH; i++) {
        const front = i === DEPTH - 1
        const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: l.t, color: front ? face : side, alphaTest: 0.5, side: THREE.DoubleSide, fog: true, alphaToCoverage: true }))
        m.position.z = (i / (DEPTH - 1) - 1) * 0.16; g.add(m)
      }
      return g
    })
  }, [])
  const g = useRef(null)
  useFrame(() => {
    const v = word(now.T)
    g.current.visible = Boolean(v)
    if (!v) return
    g.current.position.fromArray(v.pos); g.current.rotation.y = v.yaw; g.current.scale.setScalar(v.size)
    parts.forEach((p, i) => { p.position.y = v.rise(i) })
  })
  return <group ref={g}>{parts.map((p, i) => <primitive key={i} object={p} />)}</group>
}
