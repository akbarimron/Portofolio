// The circuit board of the third act: where the copper runs and what is soldered on it.
// Units are board units; x right, z towards the reader, the ESP32 sits at the origin.
const CHIP = { x: 1.7, z: 2.5 }
export const ROWS = [-4.3, 0.1, 4.5] // the three sensor connectors on each side
export const PLUG = 5.3
const PIN = 0.3, PAD = 0.36

// One copper track with a single 45 degree step, from (x0, z0) to (x1, z1).
const track = (x0, z0, x1, z1, bend) => {
  const s = Math.sign(x1 - x0) || 1, dz = Math.abs(z1 - z0)
  return [[x0, z0], [x0 + s * bend, z0], [x0 + s * (bend + dz), z1], [x1, z1]]
}

// 60 tracks, one for every agent-to-tool link of the second act: they become the copper.
export function tracks() {
  const list = []
  const pin = (i) => -1.9 + i * PIN
  for (const side of [-1, 1]) ROWS.forEach((row, r) => {
    const first = [0, 5, 11][r]
    for (let i = 0; i < 3; i++) list.push({ kind: 'sensor', sensor: (side > 0 ? 3 : 0) + r, wire: i, pts: track(side * CHIP.x, pin(first + i), side * PLUG, row + (i - 1) * PAD, 0.7) })
  })
  for (let i = 0; i < 10; i++) {
    const x = -1.35 + i * PIN, to = x * 1.5
    list.push({ kind: 'screen', wire: i, pts: [[x, CHIP.z], [x, 3.2], [to, 3.2 + Math.abs(to - x)], [to, 5.7]] })
  }
  for (const side of [-1, 1]) [[3, 3.4, -0.5], [4, 2.7, -0.35], [8, 2.9, 0.35], [9, 3.7, 0.5], [10, 3.1, 0.4]].forEach(([p, reach, step]) =>
    list.push({ kind: 'via', pts: track(side * CHIP.x, pin(p), side * (CHIP.x + reach), pin(p) + step, reach - 1) }))
  for (let i = 0; i < 6; i++) list.push({ kind: 'bus', pts: track(-9 + i * 0.5, -6.3 - i * 0.42, 12, -7.2 - i * 0.42, 6 + i * 0.4) })
  for (let i = 0; i < 5; i++) list.push({ kind: 'bus', pts: track(-3.9 - i * 0.2, 6.6 + i * 0.42, -8.6 + i * 0.3, 7.7 + i * 0.42, 1.2 + i * 0.3) })
  for (let i = 0; i < 5; i++) list.push({ kind: 'bus', pts: track(3.9 + i * 0.2, 6.6 + i * 0.42, 14, 7.7 + i * 0.42, 1.6 + i * 0.3) })
  for (let i = 0; i < 6; i++) list.push({ kind: 'bus', pts: [[10.6 + i * 0.42, -5.4], [10.6 + i * 0.42, -1 + i * 0.2], [11.4 + i * 0.42, -0.2 + i * 0.2], [11.4 + i * 0.42, 6]] })
  return list
}

// Nothing may be drilled where a part sits.
const busy = (x, z) => (Math.abs(x) < 2.3 && z > -3 && z < 9.4) || (Math.abs(x) > 4.6 && Math.abs(x) < 9.8 && ROWS.some((r) => Math.abs(z - r) < 1.1))
export function vias(count) { // on a half-unit grid
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const out = []
  while (out.length < count) {
    const x = Math.round((rnd() * 19 - 9.5) / 0.5) * 0.5, z = Math.round((rnd() * 22 - 10) / 0.5) * 0.5 // none where the text is
    if (!busy(x, z) && !out.some((v) => v[0] === x && v[1] === z)) out.push([x, z])
  }
  return out
}
