import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { stack } from '../../data/stack'

// An Obsidian-style knowledge graph of the real skill list (data/stack.js):
// me in the middle, the two skill clusters, their groups, and every tool.
// Laid out once with a small force simulation, then it breathes and turns slowly.

const INK = '#2a221b'
const EDGE = '#a8998a'
const COLORS = { me: '#d23c07', cluster: '#c2185b', group: '#e8862a', item: '#6f6358' }
const SIZE = { me: 0.3, cluster: 0.22, group: 0.15, item: 0.085 }
// a few links across clusters, like notes that mention each other
const CROSS = [['Three.js', 'React.js'], ['Unity URP', 'C# (Unity)'], ['Figma', 'React.js'], ['Blender', 'Unity URP'], ['After Effects', 'Premiere Pro'], ['Tailwind CSS', 'Figma']]

function buildGraph() {
  // the centre node has no label: the page title already says the name
  const nodes = [{ id: 'me', label: null, kind: 'me' }]
  const edges = []
  const index = new Map([['me', 0]])
  const add = (id, label, kind) => {
    if (!index.has(id)) { index.set(id, nodes.length); nodes.push({ id, label, kind }) }
    return index.get(id)
  }
  stack.forEach((c) => {
    const ci = add(`c:${c.cluster}`, c.cluster, 'cluster')
    edges.push([0, ci, 3.4])
    c.groups.forEach((g) => {
      const gi = add(`g:${g.label}`, null, 'group')
      edges.push([ci, gi, 2.4])
      g.items.forEach((it) => edges.push([gi, add(it, it, 'item'), 1.5]))
    })
  })
  CROSS.forEach(([a, b]) => index.has(a) && index.has(b) && edges.push([index.get(a), index.get(b), 2.6]))

  // force layout: repulsion between all nodes, springs on edges, gentle pull to the centre
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5 })()
  const p = nodes.map(() => new THREE.Vector3(rnd() * 8, rnd() * 8, rnd() * 8))
  const f = nodes.map(() => new THREE.Vector3())
  const d = new THREE.Vector3()
  for (let it = 0; it < 320; it++) {
    f.forEach((v) => v.set(0, 0, 0))
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        d.subVectors(p[i], p[j])
        const r2 = Math.max(d.lengthSq(), 0.05)
        d.multiplyScalar(3 / r2)
        f[i].add(d); f[j].sub(d)
      }
    }
    edges.forEach(([a, b, rest]) => {
      d.subVectors(p[b], p[a])
      const len = d.length()
      d.multiplyScalar((len - rest) * 0.12 / Math.max(len, 0.01))
      f[a].add(d); f[b].sub(d)
    })
    p.forEach((v, i) => { f[i].addScaledVector(v, -0.02); v.addScaledVector(f[i], 0.08) })
  }
  const radius = Math.max(...p.map((v) => v.length()))
  p.forEach((v) => v.multiplyScalar(6.4 / radius))
  return { nodes: nodes.map((n, i) => ({ ...n, base: p[i], phase: i * 1.7 })), edges }
}

function labelTexture(text, strong) {
  const c = document.createElement('canvas')
  const px = strong ? 44 : 34
  const ctx = c.getContext('2d')
  const font = `${strong ? 600 : 500} ${px}px "Outfit Variable", system-ui, sans-serif`
  ctx.font = font
  c.width = Math.ceil(ctx.measureText(text).width) + 16
  c.height = px + 18
  ctx.font = font
  ctx.fillStyle = INK
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 8, c.height / 2)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, aspect: c.width / c.height }
}

export default function KnowledgeGraph({ input, position = [0, 0, -11], scale = 1, labelOpacity = 0.6 }) {
  const graph = useMemo(buildGraph, [])
  // phones: a smaller graph and only the hub labels, so the title stays clean
  const narrow = useThree((st) => st.size.width < 700)
  const group = useRef()
  const meshes = useRef([])
  const sprites = useRef([])
  const lines = useRef()
  // labels are drawn once the web font is ready, so the canvas text uses Outfit
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => { document.fonts?.ready.then(() => setFontsReady(true)) ?? setFontsReady(true) }, [])
  const labels = useMemo(
    () => (fontsReady ? graph.nodes.map((n) => (n.label ? labelTexture(n.label, n.kind !== 'item') : null)) : []),
    [graph, fontsReady],
  )
  useEffect(() => () => labels.forEach((l) => l?.tex.dispose()), [labels])

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(graph.edges.length * 6), 3))
    return g
  }, [graph])
  const cur = useMemo(() => graph.nodes.map((n) => n.base.clone()), [graph])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const { x, y, progress } = input.current
    const g = group.current
    g.rotation.y += dt * 0.05
    g.rotation.x += ((y * 0.25 + progress * 0.4) - g.rotation.x) * 0.04
    g.rotation.z += ((-x * 0.12) - g.rotation.z) * 0.04
    g.position.y = position[1] + progress * 2.5

    graph.nodes.forEach((n, i) => {
      const v = cur[i].copy(n.base)
      v.x += Math.sin(t * 0.6 + n.phase) * 0.12
      v.y += Math.cos(t * 0.5 + n.phase) * 0.12
      meshes.current[i]?.position.copy(v)
      const sp = sprites.current[i]
      if (sp) sp.position.set(v.x, v.y - SIZE[n.kind] - 0.22, v.z)
    })
    const a = lineGeo.attributes.position
    graph.edges.forEach(([p, q], k) => {
      a.setXYZ(k * 2, cur[p].x, cur[p].y, cur[p].z)
      a.setXYZ(k * 2 + 1, cur[q].x, cur[q].y, cur[q].z)
    })
    a.needsUpdate = true
  })

  return (
    <group ref={group} position={position} scale={narrow ? scale * 0.7 : scale}>
      <lineSegments ref={lines} geometry={lineGeo}>
        <lineBasicMaterial color={EDGE} transparent opacity={0.55} depthWrite={false} />
      </lineSegments>
      {graph.nodes.map((n, i) => (
        <mesh key={n.id} ref={(el) => (meshes.current[i] = el)} position={n.base}>
          <sphereGeometry args={[SIZE[n.kind], 20, 20]} />
          <meshBasicMaterial color={COLORS[n.kind]} toneMapped={false} />
        </mesh>
      ))}
      {labels.map((l, i) => l && !(narrow && graph.nodes[i].kind === 'item') && (
        <sprite
          key={graph.nodes[i].id}
          ref={(el) => (sprites.current[i] = el)}
          scale={[(graph.nodes[i].kind === 'item' ? 0.34 : 0.48) * l.aspect, graph.nodes[i].kind === 'item' ? 0.34 : 0.48, 1]}
        >
          <spriteMaterial map={l.tex} transparent depthWrite={false} opacity={graph.nodes[i].kind === 'item' ? labelOpacity * 0.75 : narrow ? labelOpacity * 0.6 : labelOpacity} toneMapped={false} />
        </sprite>
      ))}
    </group>
  )
}
