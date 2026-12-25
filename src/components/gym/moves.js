// The movements of the training plan as poses of a small 3D skeleton.
// Metres. x = sideways, y = up, z = the way the athlete faces. A pose is
//   hip, chest   centre of the hips and of the shoulder line
//   hand, foot   targets of the right side [x, y, z]; the left side mirrors them (or handL / footL)
//   elbow, knee  the direction each joint points to
//   look         -1 down .. 1 up
export const BODY = { shoulder: 0.19, hip: 0.1, torso: 0.5, upper: 0.29, fore: 0.31, thigh: 0.43, shin: 0.44 }

const lerp = (a, b, t) => a + (b - a) * t
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t))
const soft = (t) => t * t * (3 - 2 * t)

// poses along a rep: [time 0..1, pose]
function track(keys, u) {
  let i = 0
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++
  const [t0, a] = keys[i], [t1, b] = keys[i + 1]
  const t = soft(Math.min(1, Math.max(0, (u - t0) / (t1 - t0 || 1))))
  const out = {}
  for (const k of Object.keys(b)) out[k] = k in a ? mix(a[k], b[k], t) : b[k]
  return out
}

// chest above the hips, leaning by `lean` radians (positive = forward)
const lean = (chest, a, l = BODY.torso) => ({ chest, hip: [0, chest[1] - Math.cos(a) * l, chest[2] - Math.sin(a) * l] })
// straight legs from the hips, `a` = 0 hanging down, PI/2 = straight out in front
const legs = (hip, a, bend = 0, spread = 0.09) => {
  const L = (BODY.thigh + BODY.shin) * (1 - bend)
  return { foot: [spread, hip[1] - Math.cos(a) * L, hip[2] + Math.sin(a) * L], knee: [0.15, 0.2, 1] }
}
const on = (b, a, bend, spread) => ({ ...b, ...legs(b.hip, a, bend, spread) })

const BAR = 2.42, G = 0.28
const grip = [G, BAR, 0]
const hang = (dy, dz, a, leg, elbow, look, bend = 0.02) => ({ ...on(lean([0, BAR + dy, dz], a), leg, bend), hand: grip, elbow, look })

const HANG = hang(-0.575, 0, 0.02, 0.06, [0.5, -0.6, 0.5], 0.25)
const PULL = hang(-0.24, -0.15, -0.3, 0.42, [0.7, -1, 0.1], 0.5)
const CHEST = hang(-0.02, -0.16, -0.26, 0.5, [0.7, -1, -0.15], 0.3)
const OVER = hang(0.19, 0.13, 0.62, 0.34, [0.5, 0.75, -1], -0.25)
const TOP = hang(0.575, 0.03, 0.05, 0.02, [0.35, 0, -1], 0.1)
const CHIN = hang(-0.11, -0.1, -0.12, 0.1, [0.75, -1, 0.05], 0.35)

const floorHand = (y = 0.05, z = 0) => [0.27, y, z]
const plank = (chest, footZ, h = 0) => {
  const foot = [0.08, 0.07, footZ], dz = chest[2] - footZ, dy = chest[1] - 0.07, L = Math.hypot(dz, dy)
  const k = 1 - BODY.torso / L
  return { chest, hip: [0, 0.07 + dy * k + h, footZ + dz * k], foot, knee: [0.1, -1, 0.1] }
}

function stride(u) { // one side of a running cycle: foot relative to the hip
  const a = u * Math.PI * 2
  const swing = Math.sin(a), lift = Math.max(0, Math.cos(a))
  return [0.07, -0.83 + lift * 0.36 + Math.max(0, -swing) * 0.05, swing * 0.44]
}
function run(u, pace) {
  const bob = Math.abs(Math.sin(u * Math.PI * 2)) * 0.05, y = 0.88 + bob
  const chest = [0, y + 0.49, 0.09 * pace], hip = [0, y, 0]
  const r = stride(u), l = stride(u + 0.5), s = Math.sin(u * Math.PI * 2) * 0.24 * pace
  return {
    chest, hip, look: 0.05, knee: [0.05, 0.1, 1], elbow: [0.35, -0.5, -1],
    foot: [r[0], hip[1] + r[1], r[2]], footL: [-l[0], hip[1] + l[1], l[2]],
    hand: [0.2, y + 0.3 - s * 0.4, 0.2 - s], handL: [-0.2, y + 0.3 + s * 0.4, 0.2 + s],
  }
}

const ease3 = (keys) => (u) => track(keys, u)
const lower = (p, d) => ({ ...p, ...Object.fromEntries(['hip', 'chest', 'hand', 'foot'].map((k) => [k, [p[k][0], p[k][1] - d, p[k][2]]])) })
const bars = (y) => ({ kind: 'parallel', y, x: 0.29, z: [-0.6, 0.6] })

// every point of both sides written out, so two different movements can be blended
const both = (p) => ({ ...p, handL: p.handL ?? [-p.hand[0], p.hand[1], p.hand[2]], footL: p.footL ?? [-p.foot[0], p.foot[1], p.foot[2]] })
export function blend(a, b, t) {
  if (t <= 0) return a
  if (t >= 1) return b
  const p = both(a), q = both(b), out = {}
  for (const k of Object.keys(q)) out[k] = mix(p[k] ?? q[k], q[k], soft(t))
  return out
}

// where the camera looks and how close it stands: high bar, or on the floor
export const frame = (m) => (m.rig.kind === 'bar' && !m.rig.low ? { y: 1.66 - (BAR - m.rig.y) * 0.35, zoom: 1.68, yaw: m.view } : { y: 0.78, zoom: 2.2, yaw: m.view })
export const between = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], soft(Math.min(1, Math.max(0, t))))]))

// rig = what the athlete holds; rep = seconds per repetition; view = camera yaw in degrees (0 = from the front)
export const BAR_Y = BAR
export const moves = {
  muscleup: { rig: { kind: 'bar', y: BAR }, rep: 4.6, view: 28, pose: ease3([[0, HANG], [0.26, PULL], [0.4, CHEST], [0.55, OVER], [0.76, TOP], [0.86, TOP], [1, TOP]]) },
  pullup: { rig: { kind: 'bar', y: BAR }, rep: 3.4, view: -24, pose: ease3([[0, HANG], [0.42, CHIN], [0.52, CHIN], [1, HANG]]) },
  bardip: { rig: { kind: 'bar', y: BAR - 0.9 }, rep: 3, view: 38, pose: (u) => lower(track([[0, TOP], [0.46, OVER], [0.54, OVER], [1, TOP]], u), 0.9) },
  pushup: {
    rig: { kind: 'blocks', y: 0.12 }, rep: 2.2, view: 62,
    pose: ease3([
      [0, { ...plank([0, 0.71, 0.04], -1.36), hand: floorHand(0.17), elbow: [0.7, 0.2, -1], look: 0.3 }],
      [0.42, { ...plank([0, 0.2, 0.04], -1.36), hand: floorHand(0.17), elbow: [0.7, 0.6, -1], look: 0.3 }],
      [0.68, { ...plank([0, 0.86, 0.02], -1.36), hand: floorHand(0.28), elbow: [0.7, 0.2, -1], look: 0.3 }],
      [1, { ...plank([0, 0.71, 0.04], -1.36), hand: floorHand(0.17), elbow: [0.7, 0.2, -1], look: 0.3 }],
    ]),
  },
  toes: {
    rig: { kind: 'bar', y: BAR }, rep: 3.2, view: 74,
    pose: ease3([[0, HANG], [0.45, hang(-0.53, -0.2, -0.75, 2.62, [0.5, -0.6, 0.5], 0.1, 0.05)], [0.55, hang(-0.53, -0.2, -0.75, 2.62, [0.5, -0.6, 0.5], 0.1, 0.05)], [1, HANG]]),
  },
  deadhang: { rig: { kind: 'bar', y: BAR }, rep: 5, view: -30, pose: (u) => { const s = Math.sin(u * Math.PI * 2) * 0.05; return hang(-0.585, s * 0.3, s, 0.05 - s, [0.5, -0.6, 0.5], 0.2) } },
  run: { rig: { kind: 'track' }, rep: 0.78, view: 74, pose: (u) => run(u, 1) },
  tempo: { rig: { kind: 'track' }, rep: 0.62, view: 74, pose: (u) => run(u, 1.25) },
  frontlever: {
    rig: { kind: 'bar', y: BAR }, rep: 5, view: 70,
    pose: (u) => {
      const s = Math.sin(u * Math.PI * 2) * 0.012, chest = [0, BAR - 0.55 + s, -0.17], hip = [0, BAR - 0.52 + s, 0.33]
      return { chest, hip, hand: grip, elbow: [0.5, -0.6, 0.5], foot: [0.08, BAR - 0.44 + s, 0.42], knee: [0.1, 1, -0.5], look: 0.2 }
    },
  },
  pike: {
    rig: { kind: 'floor' }, rep: 2.8, view: 66,
    pose: ease3([
      [0, { chest: [0, 0.55, 0.12], hip: [0, 0.93, -0.21], hand: floorHand(0.05, 0.32), elbow: [0.8, 0.4, -0.6], foot: [0.08, 0.07, -0.42], knee: [0.1, 0, 1], look: -0.6 }],
      [0.45, { chest: [0, 0.3, 0.3], hip: [0, 0.74, 0.06], hand: floorHand(0.05, 0.32), elbow: [0.8, 0.5, -0.9], foot: [0.08, 0.07, -0.42], knee: [0.1, 0, 1], look: -0.4 }],
      [1, { chest: [0, 0.55, 0.12], hip: [0, 0.93, -0.21], hand: floorHand(0.05, 0.32), elbow: [0.8, 0.4, -0.6], foot: [0.08, 0.07, -0.42], knee: [0.1, 0, 1], look: -0.6 }],
    ]),
  },
  row: {
    rig: { kind: 'bar', y: 1.12, low: true }, rep: 2.8, view: 68,
    pose: ease3([
      [0, { ...plank([0, 0.56, -0.05], 1.33), hand: [G, 1.12, 0], elbow: [0.6, -1, -0.2], knee: [0.1, 1, 0], look: 0.35 }],
      [0.45, { ...plank([0, 0.95, -0.12], 1.27), hand: [G, 1.12, 0], elbow: [0.6, -1, -0.5], knee: [0.1, 1, 0], look: 0.35 }],
      [1, { ...plank([0, 0.56, -0.05], 1.33), hand: [G, 1.12, 0], elbow: [0.6, -1, -0.2], knee: [0.1, 1, 0], look: 0.35 }],
    ]),
  },
  dips: {
    rig: bars(1.15), rep: 2.8, view: 40,
    pose: (() => {
      const at = (dy, dz, a) => { const b = lean([0, 1.15 + dy, dz], a); return { ...b, hand: [0.29, 1.15, 0], elbow: [0.25, 0.2, -1], foot: [0.08, b.hip[1] - 0.46, b.hip[2] - 0.32], knee: [0.1, -0.3, 1], look: 0.1 } }
      return ease3([[0, at(0.58, 0, 0.08)], [0.45, at(0.24, 0.13, 0.5)], [0.53, at(0.24, 0.13, 0.5)], [1, at(0.58, 0, 0.08)]])
    })(),
  },
  lsit: {
    rig: bars(0.56), rep: 5, view: 62,
    pose: (u) => {
      const s = Math.sin(u * Math.PI * 2), chest = [0, 0.56 + 0.585, -0.04], hip = [0, 0.56 + 0.09, 0.03]
      return { chest, hip, hand: [0.29, 0.56, 0], elbow: [0.25, 0.2, -1], foot: [0.06, hip[1] + 0.06 + s * 0.025, 0.89], knee: [0.1, 1, 0], look: 0.1 }
    },
  },
}
