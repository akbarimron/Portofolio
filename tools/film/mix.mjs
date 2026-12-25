// Sound of the opening film. Cuts the song to 45 seconds and puts the sound effects on the picture.
//   MUSIC=/path/The_Great.mp3 SFX="/path/Sound Effects" SEA=/path/Audio FFMPEG=ffmpeg node tools/film/mix.mjs out.wav
// Song: "The Great" by Broke For Free (Slam Funk, 2010), CC BY 3.0, 120 beats a minute.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'

const { MUSIC, SFX, SEA, FFMPEG = 'ffmpeg' } = process.env, SR = 48000, LONG = 45, N = SR * LONG
const pcm = (file) => { const r = spawnSync(FFMPEG, ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], { maxBuffer: 2 ** 30 }); if (r.status) throw new Error(`${file}: ${r.stderr}`); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)) }

// ---------------------------------------------------------------- the song
// [film second, second of the song]: every piece starts on a beat
const CUT = [[0, 26.335], [6, 48.335], [22, 32.335], [24, 110.335], [41.75, 350.085], [LONG, 0]]
const JOIN = 0.012 // the pieces overlap for 12 ms just before the beat
const song = pcm(MUSIC), music = new Float32Array(N * 2)
CUT.slice(0, -1).forEach(([at, src], i) => {
  const end = CUT[i + 1][0], a = Math.round((at - (i ? JOIN : 0)) * SR), b = Math.round(end * SR), j = Math.round(JOIN * SR)
  for (let n = a; n < b; n++) {
    const s = Math.round(src * SR) + n - Math.round(at * SR), up = i ? Math.min(1, (n - a) / j) : Math.min(1, n / (0.03 * SR)), down = Math.min(1, (b - n) / j)
    const g = Math.sin((up * Math.PI) / 2) * (i === CUT.length - 2 ? 1 : Math.sin((down * Math.PI) / 2))
    for (const c of [0, 1]) if (n >= 0) music[n * 2 + c] += (song[s * 2 + c] ?? 0) * g
  }
})

// the quiet parts step back a little, so that both drops land harder: [film second, dB]
const RIDE = [[0, -3.5], [4, -3.5], [5.9, -1.5], [5.99, 0], [21.95, 0], [22, -2.5], [23.95, -2.5], [24, -1.5], [25.95, -1.5], [26, 0], [LONG, 0]]
for (let i = 0; i < N; i++) { const t = i / SR, k = Math.max(1, RIDE.findIndex((r) => r[0] >= t)), [a, u] = RIDE[k - 1], [b, v] = RIDE[k], g = 10 ** ((u + ((v - u) * (t - a)) / (b - a)) / 20); music[i * 2] *= g; music[i * 2 + 1] *= g }

// ---------------------------------------------------------------- the effects
const W = 'whoosh trantition.mp4', CAM = 'camera sound effect .mp4'
// name: [file, from, to, loudest moment]
const CLIPS = {
  swish: [W, 2.66, 3.6, 2.74], sweep: [W, 4.12, 5.3, 4.73], air: [W, 6.7, 7.45, 6.89], burst: [W, 8.22, 9.6, 8.35], big: [W, 11.7, 13.2, 12.47], breath: [W, 15, 15.95, 15.19],
  quick: [W, 17.5, 17.97, 17.66], thump: [W, 18.8, 19, 18.85], knock: [W, 20.3, 20.62, 20.38],
  rise: ['Long Cinematic Whoosh Sound Effect.mp3', 1.65, 3.3, 2.87], pop: ['BUBBLE POP SOUND EFFECT - FREE.mp3', 1.845, 2.05, 1.87],
  glitch: ['4 Glitch Sound Effects.mp4', 7.14, 7.5, 7.18], tape: ['Sound Effects - Tape Rewind Cinematic Transition [FREE].mp3', 3.38, 4.26, 4.2],
  shot1: [CAM, 3.49, 3.85, 3.51], shot2: [CAM, 3.91, 4.25, 3.93], shot3: [CAM, 5.15, 5.5, 5.17], shot4: [CAM, 12.77, 13.1, 12.85], spark: ['sparkle-loop-89472.mp3', 0.03, 1.4, 0.2],
  splash: ['big_splash.ogg', 2.2, 3.6, 2.35], burble: ['emerge.ogg', 0.06, 0.95, 0.83], dive: ['submerge.ogg', 0.2, 1.75, 0.45], slap: ['hull_slap.ogg', 2.58, 3.05, 2.69],
}
// [film second of the loudest moment, clip, how far it stands out of the music in dB, { rate, pan }]
// "Stands out" is measured in the octave where the effect is strongest: 0 is just heard, 6 is clearly in front.
const CUES = [
  [0.96, 'rise', 3, { rate: 1.15 }], [1, 'slap', 6, { rate: 1.25 }], [1.02, 'knock', 3],
  [3.75, 'quick', 5], [4.25, 'thump', 4], [4.75, 'glitch', 4], [5, 'shot1', 4], [5.25, 'shot2', 5], [5.5, 'shot3', 5], [5.75, 'knock', 4],
  [6.03, 'burst', 5], [7.4, 'sweep', 4, { pan: [0.7, -0.7] }], [8, 'pop', 7, { rate: 0.8 }], [8.5, 'pop', 3], [9, 'pop', 3, { rate: 1.12 }], [9.25, 'pop', 4, { rate: 1.34 }],
  [9.94, 'burble', 4], [10.04, 'splash', 6], [11.52, 'air', 5, { pan: [-0.7, 0.7] }], [12.99, 'dive', 7], [13.45, 'spark', 0],
  [14.5, 'swish', 3, { pan: [-0.3, 0.3] }], [15, 'shot1', 6], [15.02, 'pop', 3, { rate: 0.7 }], [15.8, 'shot4', 5], [16, 'burst', 5, { pan: [0.6, -0.6] }], [16.12, 'shot2', 4],
  [17, 'quick', 5, { pan: [0.7, -0.7] }], [18, 'air', 4, { rate: 1.3, pan: [0.7, -0.7] }], [18.5, 'quick', 5, { rate: 1.1, pan: [0.7, -0.7] }], [19, 'knock', 4], [19.5, 'quick', 5, { rate: 0.92, pan: [0.7, -0.7] }], [20, 'swish', 2, { rate: 1.2, pan: [0.7, -0.7] }], [20.5, 'quick', 5, { pan: [0.7, -0.7] }],
  [21.4, 'big', 4, { rate: 1.1, pan: [-0.6, 0.5] }], [22, 'pop', 7, { rate: 0.7 }], [23, 'pop', 5, { rate: 0.9 }], [23.06, 'air', 1, { rate: 0.9, pan: [0.6, 0] }], [24, 'pop', 5],
  [24.88, 'sweep', 4, { rate: 1.1, pan: [-0.6, 0.6] }], [25.02, 'glitch', 4, { pan: [0.4, 0.4] }],
  ...[25.39, 25.48, 25.57, 25.67, 25.76, 25.85].map((t, i) => [t, 'pop', 2, { rate: [1.2, 1.35, 1.5, 1.6, 1.8, 2][i], pan: i < 3 ? [0.1, 0.1] : [0.7, 0.7] }]),
  [26.01, 'burst', 6, { pan: [-0.7, 0.7] }], [26.8, 'sweep', 5, { rate: 1.2 }], [27.25, 'quick', 5], [27.5, 'quick', 5, { rate: 0.92, pan: [0.7, -0.7] }],
  [28.02, 'glitch', 6], [28.2, 'spark', 0, { pan: [0.4, 0.4] }], [28.52, 'air', 5, { rate: 1.15, pan: [0.5, 0] }], [28.93, 'big', 5, { rate: 1.3 }], [29.02, 'slap', 7, { rate: 0.8 }], [29.5, 'swish', 4, { rate: 1.1, pan: [0.7, -0.7] }],
  [30, 'thump', 5], [30.08, 'pop', 3, { rate: 1.1, pan: [-0.5, -0.5] }], [30.17, 'pop', 3, { rate: 1.3 }], [30.26, 'pop', 3, { rate: 1.5, pan: [0.5, 0.5] }], [30.5, 'shot2', 5], [30.75, 'shot3', 5],
  [31.02, 'burst', 6], [31.12, 'slap', 4, { rate: 0.8 }], [31.85, 'breath', 1, { rate: 0.8, pan: [0.4, 0.4] }], [32.5, 'slap', 8, { rate: 0.7 }], [33, 'slap', 7, { rate: 0.76 }], [33.88, 'tape', 6, { rate: 1.15 }],
  [34.02, 'burst', 5], [34.04, 'knock', 4], [37.86, 'sweep', 3, { rate: 1.1 }],
  [38, 'knock', 5], [38.5, 'quick', 5, { pan: [0.6, -0.6] }], [39, 'quick', 5, { rate: 0.9, pan: [0.6, -0.6] }], [39.5, 'air', 4, { rate: 1.25, pan: [0.6, -0.6] }], [40, 'quick', 5, { rate: 1.1, pan: [0.6, -0.6] }], [40.5, 'quick', 5, { pan: [0.6, -0.6] }], [41, 'swish', 2, { rate: 1.15, pan: [0.6, -0.6] }], [41.55, 'sweep', 4, { rate: 1.15 }],
  [42, 'slap', 7, { rate: 1.15 }], [42.25, 'pop', 6, { rate: 0.8 }], [42.75, 'pop', 6, { rate: 0.9 }], [43.375, 'pop', 6, { rate: 1.05 }], [43.75, 'pop', 7, { rate: 1.3 }],
]
// beds: [from, to, file, start in the file, dB against the song]
const BEDS = [[9.7, 11.5, 'boat_lap.ogg', 19.5, -11], [11.5, 13, 'surf_far.ogg', 1, -10], [13, 14.5, 'under_reef.ogg', 9, -9]]

const files = new Map(), open = (f) => { if (!files.has(f)) files.set(f, pcm(`${f.endsWith('.ogg') ? SEA : SFX}/${f}`)); return files.get(f) }
const rms = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length / 2, Math.round(b * SR)); i++) { s += (x[i * 2] ** 2 + x[i * 2 + 1] ** 2) / 2; n++ } return Math.sqrt(s / Math.max(1, n)) }
const crest = (x, a, b) => { let m = 0; for (let i = Math.max(0, Math.round(a * SR)) * 2; i < Math.min(x.length, Math.round(b * SR) * 2); i++) m = Math.max(m, Math.abs(x[i])); return m }
const dB = (v) => 10 ** (v / 20)
// energy per octave (125 Hz to 16 kHz) of 170 ms around a moment
const SIZE = 8192, OCTAVES = [125, 250, 500, 1000, 2000, 4000, 8000]
function octaves(x, t) {
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE), from = Math.round((t - 0.06) * SR)
  for (let i = 0; i < SIZE; i++) { const k = (from + i) * 2, w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE); re[i] = (((x[k] ?? 0) + (x[k + 1] ?? 0)) / 2) * w }
  for (let i = 1, j = 0; i < SIZE; i++) { let bit = SIZE >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) [re[i], re[j]] = [re[j], re[i]] }
  for (let len = 2; len <= SIZE; len <<= 1) for (let i = 0; i < SIZE; i += len) for (let k = 0; k < len / 2; k++) {
    const q = (-2 * Math.PI * k) / len, c = Math.cos(q), s = Math.sin(q), a = i + k, b = a + len / 2, r = re[b] * c - im[b] * s, m = re[b] * s + im[b] * c
    re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m
  }
  return OCTAVES.map((f) => { let e = 0; for (let k = Math.round((f * SIZE) / SR); k < Math.min(SIZE / 2, Math.round((f * 2 * SIZE) / SR)); k++) e += re[k] ** 2 + im[k] ** 2; return 10 * Math.log10(e + 1e-9) })
}
const fx = new Float32Array(N * 2)

// a gentle high-pass keeps the effects out of the way of the kick and the bass
function highpass(x, hz) { const k = Math.exp((-2 * Math.PI * hz) / SR); for (const c of [0, 1]) { let low = 0; for (let i = c; i < x.length; i += 2) { low = low * k + x[i] * (1 - k); x[i] -= low } } return x }
function place(at, name, rel, { rate = 1, pan } = {}) {
  const [file, a, b, hit] = CLIPS[name], src = open(file), n = Math.floor(((b - a) / rate) * SR), x = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    const p = a * SR + i * rate, k = Math.floor(p), f = p - k, fade = Math.min(1, i / (0.004 * SR)) * Math.min(1, (n - i) / (Math.min(0.12, (b - a) * 0.3) * SR))
    for (const c of [0, 1]) x[i * 2 + c] = ((src[k * 2 + c] ?? 0) * (1 - f) + (src[k * 2 + 2 + c] ?? 0) * f) * fade
  }
  highpass(x, name === 'slap' ? 60 : 110)
  const peak = (hit - a) / rate, own = octaves(x, peak), song = octaves(music, at), top = Math.max(...own)
  // raise it until it stands out in one of its strong octaves, but never let a click stick out above the drums
  const lift = Math.min(...own.map((v, i) => (v > top - 10 ? Math.max(song[i], 12) + rel - v : Infinity)))
  const g = Math.min(dB(lift), (Math.max(0.12, crest(music, at - 0.5, at + 0.5)) * 1.1) / crest(x, 0, n / SR)), start = Math.round((at - peak) * SR)
  if (process.env.TELL) console.log(at, name, `lift ${lift.toFixed(1)}`, g < dB(lift) * 0.99 ? `held back by ${(lift - 20 * Math.log10(g)).toFixed(1)} dB` : '')
  for (let i = 0; i < n; i++) {
    const o = start + i; if (o < 0 || o >= N) continue
    let l = x[i * 2], r = x[i * 2 + 1]
    if (pan) { const v = pan[0] + (pan[1] - pan[0]) * (i / n), m = (l + r) / 2, q = ((v + 1) * Math.PI) / 4; l = m * Math.cos(q) * 1.414; r = m * Math.sin(q) * 1.414 }
    fx[o * 2] += l * g; fx[o * 2 + 1] += r * g
  }
}
for (const c of CUES) place(...c)
for (const [a, b, file, from, rel] of BEDS) {
  const src = open(file), g = (rms(music, a, b) * dB(rel)) / rms(src, from, from + b - a), n = Math.round((b - a + 0.25) * SR)
  for (let i = 0; i < n; i++) { const o = Math.round(a * SR) + i, e = Math.min(1, i / (0.2 * SR)) * Math.min(1, (n - i) / (0.25 * SR)), s = Math.round(from * SR) + i; if (o < N) for (const c of [0, 1]) fx[o * 2 + c] += (src[s * 2 + c] ?? 0) * g * e }
}

// ---------------------------------------------------------------- together
const mix = new Float32Array(N * 2)
let top = 0
for (let i = 0; i < N * 2; i++) { const t = i / 2 / SR, end = t > LONG - 0.25 ? (LONG - t) / 0.25 : 1; mix[i] = (music[i] + fx[i]) * end; top = Math.max(top, Math.abs(mix[i])) }
const save = (x, out, filter) => { const r = spawnSync(FFMPEG, ['-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-i', '-', '-af', filter, '-c:a', 'pcm_s24le', out], { input: Buffer.from(x.buffer), maxBuffer: 2 ** 30 }); if (r.status) throw new Error(String(r.stderr)) }
const measure = (f) => { const r = spawnSync(FFMPEG, ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']), s = String(r.stderr); return { I: +s.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/)?.[1], peak: +s.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1] } }
const out = process.argv[2] ?? 'mix.wav', dir = out.replace(/\.wav$/, '')
save(mix, out, `volume=${0.5 / top}`)
const first = measure(out), gain = -14 - first.I, chain = `volume=${(0.5 / top) * dB(gain)},alimiter=limit=${dB(-1.5).toFixed(4)}:attack=2:release=60:level=false:latency=true`
save(mix, out, chain)
if (process.env.STEMS) { save(music, `${dir}-music.wav`, `volume=${(0.5 / top) * dB(gain)}`); save(fx, `${dir}-fx.wav`, `volume=${(0.5 / top) * dB(gain)}`) }
console.log({ first, gain: gain.toFixed(2), now: measure(out), cues: CUES.length })
fs.statSync(out)
