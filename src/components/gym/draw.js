import { BODY } from './moves'

// Draws the skeleton as a small paper-cut athlete on a 2D canvas: joints are solved in 3D, projected
// with a real camera, and painted back to front.
const C = { skin: '#c98a5e', skinDark: '#a96d45', shirt: '#d23c07', shirtDark: '#a82d02', short: '#1b1611', shortDark: '#000', shoe: '#ffffff', hair: '#1b1611', bar: '#d23c07', steel: '#1b1611' }

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const len = (a) => Math.hypot(a[0], a[1], a[2])
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// two bones from a towards b; the joint points to `pole`
function solve(a, b, l1, l2, pole) {
  const v = sub(b, a), d = Math.min(len(v), (l1 + l2) * 0.999), n = unit(v)
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  const side = unit(add(pole, n, -dot(pole, n)))
  return { mid: add(add(a, n, x), side, h), end: add(a, n, d) }
}

function limb(ctx, a, b, ra, rb, color) { // two circles and their tangents
  const A = ra * a.k, B = rb * b.k, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
  ctx.fillStyle = color
  ctx.beginPath()
  if (d <= Math.abs(A - B) + 0.01) { ctx.arc(A > B ? a.x : b.x, A > B ? a.y : b.y, Math.max(A, B), 0, 7); ctx.fill(); return }
  const t = Math.atan2(dy, dx), o = Math.acos((A - B) / d)
  ctx.arc(a.x, a.y, A, t + o, t - o + Math.PI * 2)
  ctx.arc(b.x, b.y, B, t - o, t + o)
  ctx.closePath(); ctx.fill()
}

const ball = (ctx, p, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, r * p.k), 0, 7); ctx.fill() }

export function skeleton(pose) {
  const { hip, chest } = pose, up = unit(sub(chest, hip)), right = [1, 0, 0], fwd = unit(cross(right, up))
  const side = (s) => {
    const hand = s > 0 ? pose.hand : pose.handL ?? [-pose.hand[0], pose.hand[1], pose.hand[2]]
    const foot = s > 0 ? pose.foot : pose.footL ?? [-pose.foot[0], pose.foot[1], pose.foot[2]]
    const sh = add(add(chest, right, s * BODY.shoulder), up, 0.01), hp = add(hip, right, s * BODY.hip)
    const arm = solve(sh, hand, BODY.upper, BODY.fore, [pose.elbow[0] * s, pose.elbow[1], pose.elbow[2]])
    const leg = solve(hp, foot, BODY.thigh, BODY.shin, [pose.knee[0] * s, pose.knee[1], pose.knee[2]])
    const shin = unit(sub(leg.end, leg.mid)), toe = unit(add(cross([-1, 0, 0], shin), shin, 0.35))
    return { sh, hp, elbow: arm.mid, hand: arm.end, knee: leg.mid, foot: leg.end, toe: add(leg.end, toe, 0.15) }
  }
  const look = pose.look ?? 0, neck = add(chest, up, 0.09)
  const head = add(add(neck, up, 0.15), fwd, 0.03 + look * -0.03)
  const hu = unit(add(up, fwd, -look * 0.6)), hf = unit(cross(right, hu))
  return { up, right, fwd, neck, head, hu, hf, hip, chest, R: side(1), L: side(-1) }
}

// `look` swaps colours, for backgrounds where the usual kit would disappear
export function drawAthlete(ctx, pose, cam, look) {
  const T = look ? { ...C, ...look } : C
  const s = skeleton(pose), P = (p) => cam(p), parts = []
  const push = (z, fn) => parts.push({ z, fn })
  const mid = (a, b, t = 0.5) => add(a, sub(b, a), t)

  for (const k of ['R', 'L']) {
    const q = s[k], far = P(q.sh).z < P(s.chest).z - 0.02
    const skin = far ? T.skinDark : T.skin, short = far ? T.shortDark : T.short
    push(P(mid(q.sh, q.elbow)).z + 0.02, () => { limb(ctx, P(q.sh), P(q.elbow), 0.062, 0.045, skin); limb(ctx, P(q.sh), P(mid(q.sh, q.elbow, 0.38)), 0.074, 0.064, far ? T.shirtDark : T.shirt) })
    push(P(mid(q.elbow, q.hand)).z + 0.03, () => { limb(ctx, P(q.elbow), P(q.hand), 0.049, 0.03, skin); ball(ctx, P(q.hand), 0.045, skin) })
    push(P(mid(q.hp, q.knee)).z, () => { limb(ctx, P(q.hp), P(q.knee), 0.09, 0.056, skin); limb(ctx, P(q.hp), P(mid(q.hp, q.knee, 0.62)), 0.1, 0.083, short) })
    push(P(mid(q.knee, q.foot)).z, () => { limb(ctx, P(q.knee), P(q.foot), 0.058, 0.034, skin); limb(ctx, P(mid(q.knee, q.foot, 0.82)), P(q.foot), 0.04, 0.038, T.shoe) })
    push(P(q.foot).z + 0.01, () => { const a = P(add(q.foot, sub(q.foot, q.knee), 0.05)); limb(ctx, a, P(q.toe), 0.05, 0.036, T.steel); limb(ctx, P(q.foot), P(mid(q.foot, q.toe, 0.8)), 0.042, 0.03, T.shoe) })
  }
  const bodyZ = P(mid(s.hip, s.chest)).z
  push(bodyZ, () => {
    const lo = add(s.hip, s.up, 0.06), waist = add(s.hip, s.up, 0.17), hi = add(s.chest, s.up, -0.06)
    limb(ctx, P(add(lo, s.right, -0.055)), P(add(lo, s.right, 0.055)), 0.1, 0.1, T.short)
    limb(ctx, P(add(waist, s.right, -0.045)), P(add(waist, s.right, 0.045)), 0.095, 0.095, T.shirt)
    for (const x of [-0.1, 0, 0.1]) limb(ctx, P(add(waist, s.right, x * 0.5)), P(add(hi, s.right, x)), 0.09, 0.105, T.shirt)
    limb(ctx, P(add(s.chest, s.right, -0.13)), P(add(s.chest, s.right, 0.13)), 0.07, 0.07, T.shirt)
  })
  push(P(s.neck).z + 0.005, () => limb(ctx, P(add(s.chest, s.up, 0.02)), P(add(s.neck, s.up, 0.04)), 0.058, 0.05, T.skinDark))
  const face = (f, u, r = 0) => add(add(add(s.head, s.hf, f), s.hu, u), s.right, r)
  push(P(s.head).z, () => {
    const front = P(face(0.1, 0)).z - P(s.head).z
    const hairFirst = front > 0
    const hair = () => { for (const [f, u, r, q] of [[-0.03, 0.075, 0, 0.115], [-0.055, 0.03, 0, 0.112], [0.045, 0.1, 0.03, 0.062], [0.03, 0.105, -0.045, 0.06], [0.07, 0.085, 0.0, 0.05], [-0.06, 0.09, 0.03, 0.08]]) ball(ctx, P(face(f, u, r)), q, T.hair) }
    if (hairFirst) hair()
    ball(ctx, P(face(0.012, 0)), 0.108, T.skin); ball(ctx, P(face(0.03, -0.05)), 0.082, T.skin)
    for (const r of [-1, 1]) if (P(face(0, 0, r * 0.11)).z > P(s.head).z - 0.06) ball(ctx, P(face(-0.01, -0.012, r * 0.108)), 0.024, T.skinDark)
    if (hairFirst) {
      for (const [f, u, r, q] of [[0.05, 0.1, 0.035, 0.058], [0.04, 0.108, -0.045, 0.056], [0.066, 0.092, -0.005, 0.046]]) ball(ctx, P(face(f, u, r)), q, T.hair)
      for (const r of [-1, 1]) { const e = P(face(0.108, 0.004, r * 0.042)); if (e.z > P(s.head).z + 0.02) { ball(ctx, e, 0.0125, T.hair); limb(ctx, P(face(0.112, 0.036, r * 0.028)), P(face(0.106, 0.036, r * 0.062)), 0.006, 0.006, T.hair) } }
      const a = P(face(0.108, -0.05, -0.022)), b = P(face(0.108, -0.05, 0.022))
      if (Math.min(a.z, b.z) > P(s.head).z + 0.02) limb(ctx, a, b, 0.005, 0.005, T.skinDark)
    } else hair()
  })
  return parts.sort((a, b) => a.z - b.z)
}

// what the athlete holds on to. `k` = how present it is: a bar comes down from above, the rest rises from the floor
export function rigParts(ctx, rig, cam, { span = 1.15, posts = true, k = 1, tones = C } = {}) {
  if (k <= 0) return []
  const up = 1 - k * k * (3 - 2 * k)
  const [left, right] = Array.isArray(span) ? span : [span, span]
  const parts = [], rod = (a, b, r, color) => parts.push({ z: (cam(a).z + cam(b).z) / 2, fn: () => { ctx.globalAlpha = Math.min(1, k * 1.6); limb(ctx, cam(a), cam(b), r, r, color); ctx.globalAlpha = 1 } })
  if (rig.kind === 'bar') {
    const y = rig.y + up * 2.6
    rod([-left, y, 0], [right, y, 0], 0.03, tones.bar)
    if (posts) for (const s of [-1, 1]) { rod([s * left * 0.96, y, -0.03], [s * left * 0.96, 0, -0.03], 0.032, tones.steel); rod([s * left * 0.96, 0.02, -0.5], [s * left * 0.96, 0.02, 0.5], 0.03, tones.steel) }
  }
  if (rig.kind === 'parallel') for (const s of [-1, 1]) {
    const [a, b] = rig.z, y = rig.y * (1 - up)
    rod([s * rig.x, y, a], [s * rig.x, y, b], 0.028, tones.bar)
    for (const z of [a * 0.85, b * 0.85]) { rod([s * rig.x, y - 0.02, z], [s * rig.x, 0, z], 0.026, tones.steel); rod([s * rig.x - 0.16, 0.02, z], [s * rig.x + 0.16, 0.02, z], 0.024, tones.steel) }
  }
  if (rig.kind === 'blocks') for (const s of [-1, 1]) for (const y of [0.035, 0.09]) rod([s * (0.27 + up), y, -0.13], [s * (0.27 + up), y, 0.13], 0.045, tones.steel)
  return parts
}

// a rubber mat on the floor: its corners turn with the camera, which is what makes the orbit readable
export function mat(ctx, cam, { x = 1.5, z = 1.05, color = '#e2d8c9' } = {}) {
  ctx.fillStyle = color; ctx.beginPath()
  for (const [a, b] of [[-x, -z], [x, -z], [x, z], [-x, z]]) { const p = cam([a, 0, b]); ctx.lineTo(p.x, p.y) }
  ctx.closePath(); ctx.fill()
}

// The real shadow of the pose, cast on the floor by a low sun. One path, so overlaps do not get darker.
export function shadow(ctx, cam, pose, { rig, alpha = 0.16, sun = [0.55, -0.42] } = {}) {
  const s = skeleton(pose), path = new Path2D()
  const down = (p) => cam([p[0] + p[1] * sun[0], 0, p[2] + p[1] * sun[1]])
  const add2 = (a, b, r) => {
    const A = down(a), B = down(b), ra = r * A.k * 0.62, rb = r * B.k * 0.62, t = Math.atan2(B.y - A.y, B.x - A.x) + Math.PI / 2
    path.moveTo(A.x + Math.cos(t) * ra, A.y + Math.sin(t) * ra)
    path.arc(A.x, A.y, ra, t, t + Math.PI); path.arc(B.x, B.y, rb, t + Math.PI, t + Math.PI * 2); path.closePath()
  }
  for (const q of [s.R, s.L]) { add2(q.sh, q.elbow, 0.06); add2(q.elbow, q.hand, 0.05); add2(q.hp, q.knee, 0.1); add2(q.knee, q.foot, 0.06); add2(q.foot, q.toe, 0.05) }
  add2(s.hip, s.chest, 0.17); add2(s.R.sh, s.L.sh, 0.08); add2(s.neck, s.head, 0.1)
  if (rig?.kind === 'bar') add2([-rig.span, rig.y, 0], [rig.span, rig.y, 0], 0.035)
  ctx.fillStyle = `rgb(27 22 17 / ${alpha})`; ctx.fill(path)
}
