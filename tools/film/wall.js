import * as THREE from 'three'
import { C, FPS, H, SHUTTER, W, at, back, clamp, into, lerp, out, picture, ring, setFont, soft, steps, width } from './kit'

// Chapter 4: the bar is a rail that screens hang from. The camera jumps to the next one on every beat;
// then they all let go and gather in a ball, which the next chapter turns into the notes of the vault.
const D = 20, FOV = 30, VIEW = 2 * D * Math.tan((FOV * Math.PI) / 360), PX = H / VIEW // pixels per unit on the wall
const GX = 23, GY = 14.5, RAIL = 4.82

// [seconds, cell, picture, name, one line about it, side of the picture]
export const SHOW = [
  { t: 16, at: [0, 0], img: 'award-impact-trophy.webp', name: 'Juara 1', note: ['Learning Innovation,', 'IMPACT 2026'], tall: true },
  { t: 17, at: [1, 0], img: 'sp', name: 'SpeakPrep', note: ['Latihan bicara', 'bahasa Inggris', 'dengan partner AI'], side: 1 },
  { t: 18, at: [1, -1], img: 'codegarage-mesin.webp', name: 'CodeGarage', note: ['Game belajar OOP'], side: -1 },
  { t: 18.5, at: [2, -1], img: 'micro-tebing.webp', name: 'Panjat Tebing Strukdat', note: ['Game kelas', 'real-time'], side: 1 },
  { t: 19, at: [2, 0], img: 'penaguru-cover.webp', name: 'PenaGuru', note: ['Ruang kerja guru'], side: -1 },
  { t: 19.5, at: [3, 0], img: 'palta67-maxwin.webp', name: 'PALTA67', note: ['Simulasi jebakan', 'judi online'], side: 1 },
  { t: 20, at: [3, -1], img: 'kulityea-atur.webp', name: 'KulitYea Photobooth', note: ['Photobooth web'], side: -1 },
  { t: 20.5, at: [4, -1], img: 'quickchat-masuk.webp', name: 'quickchat', note: ['WhatsApp Web', 'pakai Rust'], side: 1 },
]
const MORE = ['aragonica-laut', 'homeserver-cover', 'room404', 'multiverse-cover', 'grimoire-judul', 'dppm-penelitian', 'litabmas-dashboard', 'studyduel', 'aragonica-web-hero', 'speakprep-landing.png', 'codegarage-kota', 'micro-hp', 'palta67-gameplay', 'multiverse-battle', 'grimoire-battle', 'aragonica-kampung', 'aragonica-terumbu', 'aragonica-web-anatomy', 'speakprep-levels.png', 'penaguru-kelas', 'room404-3', 'multiverse-papan', 'grimoire-golem', 'aragonica-ruang-kemudi', 'dppm-grup-riset', 'riseup-photobooth', 'codegarage-pintu', 'aragonica-stik']
const GATHER = 21

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace
document.getElementById('root').append(renderer.domElement)
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.canvas)
const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.3, 200)

const texture = (src) => { const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.CanvasTexture(toCanvas(src)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
function toCanvas(img) { const k = Math.min(1, 1400 / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c }
const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)

// lettering painted on the wall: returns a mesh whose left baseline sits at its origin
function lettering(text, size, weight, color, track = -0.04) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), px = size * PX * 1.25, w = width(x, text, px, weight, track)
  c.width = Math.ceil(w + px * 0.1); c.height = Math.ceil(px * 1.12)
  setFont(x, px, weight, track); x.fillStyle = color; x.fillText(text, px * 0.04, px * 0.84)
  const k = 1 / (PX * 1.25), m = plane(c.width * k, c.height * k, new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false }))
  m.geometry.translate((c.width / 2 - px * 0.04) * k, (px * 0.84 - c.height / 2) * k, 0)
  m.userData.w = w * k
  return m
}
const shade = (() => { // soft shadow of a sheet
  const c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d'); x.filter = 'blur(20px)'; x.fillStyle = '#4a3a24'; x.fillRect(48, 48, 160, 160)
  return new THREE.CanvasTexture(c)
})()

function sheet(img, w, h, straps) {
  const g = new THREE.Group(), pic = plane(w, h, new THREE.MeshBasicMaterial({ map: texture(img), side: THREE.DoubleSide })), rim = plane(w + 0.16, h + 0.16, new THREE.MeshBasicMaterial({ color: '#ffffff' }))
  rim.position.z = -0.03; g.add(rim, pic); g.userData = { pic, rim, w, h, straps: [] }
  if (straps) for (const s of [-0.34, 0.34]) { const b = plane(0.24, straps, new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.DoubleSide })); b.position.set(s * w, h / 2 + straps / 2 - 0.12, 0.02); g.add(b); g.userData.straps.push(b) }
  return g
}

const items = [], rails = [], paint = []
let video = []
async function build() {
  video = await Promise.all(Array.from({ length: 36 }, (_, i) => picture(`/__frames/sp/${String(i).padStart(4, '0')}.jpg`)))
  for (const s of SHOW) {
    const [cx, cy] = [s.at[0] * GX, s.at[1] * GY], img = s.img === 'sp' ? video[0] : await picture(`/images/porto/${s.img}`), r = img.width / img.height
    const h = s.tall ? 7.9 : Math.min(6.1, 11.2 / r), w = h * r, top = RAIL - 0.85, hold = new THREE.Group(), sh = sheet(img, w, h, top < RAIL ? RAIL - top + 0.1 : 0)
    const x = s.tall ? -4.9 : s.side * (8.62 - w / 2)
    hold.position.set(cx + x, cy + RAIL, 0.95); sh.position.y = top - h / 2 - RAIL; hold.add(sh); scene.add(hold)
    const dark = plane(w * 1.6, h * 1.6, new THREE.MeshBasicMaterial({ map: shade, transparent: true, opacity: 0.3, depthWrite: false })); scene.add(dark)
    items.push({ hold, sh, dark, s, x: cx + x, y: cy + top - h / 2, w, h, show: true })
    // name and note
    const em = lettering(s.name, 1, 900, C.ink), size = s.tall ? 2.62 : Math.min(2.45, 17.2 / em.userData.w), name = lettering(s.name, size, 900, C.ink)
    name.position.set(cx + (s.tall ? -0.35 : -8.62), cy + (s.tall ? 0.35 : -4.5), 0.01)
    const notes = s.note.map((n, i) => { const m = lettering(n, s.tall ? 0.82 : 0.66, s.tall ? 600 : 500, s.tall ? C.ember : C.ink, -0.02); m.position.set(cx + (s.tall ? -0.28 : s.side > 0 ? -8.58 : 8.62 - 5.6), cy + (s.tall ? -1.05 - i * 0.98 : 3.35 - i * 0.82), 0.01); return m })
    if (!s.tall && s.side < 0) notes.forEach((m) => { m.position.x = cx + x + w / 2 + 0.55 })
    scene.add(name, ...notes); paint.push({ t: s.t, name, notes, y: name.position.y })
  }
  for (const row of [0, -1]) {
    const g = new THREE.Group()
    for (const [y, h, c, z] of [[0, 0.29, C.ember, 0], [0.078, 0.05, C.emberLight, 0.01], [-0.11, 0.07, C.emberDark, 0.01]]) { const b = plane(GX * 9, h, new THREE.MeshBasicMaterial({ color: c })); b.position.set(GX * 2, y, z); g.add(b) }
    const under = plane(GX * 9, 0.42, new THREE.MeshBasicMaterial({ color: '#e9e0d1' })); under.position.set(GX * 2 + 0.4, -0.55, -0.9); g.add(under)
    g.position.set(0, row * GY + RAIL, 1); scene.add(g); rails.push(g)
  }
  for (const n of MORE) {
    const img = await picture(`/images/porto/${n.includes('.') ? n : `${n}.webp`}`), r = img.width / img.height, h = r > 1 ? 4.2 : 6, w = h * r, hold = new THREE.Group(), sh = sheet(img, w, h, 0)
    hold.add(sh); scene.add(hold); items.push({ hold, sh, w, h, show: false })
  }
}

const whipEase = (v) => (v < 0.5 ? 16 * v ** 5 : 1 - 16 * (1 - v) ** 5)
function eye(T) {
  let x = -GX * 0.9, y = 0, roll = 0, z = 0
  const from = [-GX * 0.9, 0]
  SHOW.forEach((s, i) => {
    const p = i ? SHOW[i - 1].at.map((v, j) => v * [GX, GY][j]) : from, q = s.at.map((v, j) => v * [GX, GY][j]), v = clamp((T - s.t + (i ? 0.13 : 0.02)) / (i ? 0.3 : 0.26))
    if (v <= 0) return
    const e = i ? whipEase(v) : out(v, 4), over = ring(T - s.t - 0.1, 1.5, 8) * 0.03 * (v >= 1 ? 1 : 0), b = Math.sin(v * Math.PI)
    x = lerp(p[0], q[0], e + over); y = lerp(p[1], q[1], e + over); z = b * 2.4; roll = b * 0.07 * (q[0] > p[0] ? -1 : 1) * (i % 2 ? 1 : -1)
  })
  const i = SHOW.findLastIndex((s) => T >= s.t), hold = i < 0 ? 0 : T - SHOW[i].t
  return { x: x + hold * 0.35 * (i % 2 ? 1 : -1), y, z: z - Math.min(hold, 1) * 0.7, roll }
}

const HOME = [4 * GX + 3.62, -GY - 0.11], Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), OLD = new THREE.Quaternion()
function pose(T) {
  const e = eye(Math.min(T, GATHER)), go = T - GATHER
  const settle = at(T, GATHER, GATHER + 0.4) // back to a calm frontal view for the next chapter
  cam.position.set(lerp(e.x, 4 * GX, settle), lerp(e.y, -GY, settle), D + lerp(e.z, 0, settle)); cam.rotation.set(0, 0, lerp(e.roll, 0, settle))
  rails.forEach((r, i) => { r.position.y = [0, -GY][i] + RAIL + at(T, GATHER - 0.03, GATHER + 0.3, into) * 7 })
  paint.forEach((p) => { const fall = at(T, GATHER - 0.04, GATHER + 0.26, into); p.name.position.y = p.y - fall * 8; const rise = at(T, p.t - 0.02, p.t + 0.3, (v) => out(v, 4)); p.notes.forEach((m, i) => { m.visible = go < 0; m.material.opacity = clamp((T - p.t - 0.02 - i * 0.04) / 0.12); m.position.x = (m.userData.x ??= m.position.x) + (1 - rise) * 1.2 }) })
  const spin = -1.5 + Math.max(0, go) * 1.55, size = lerp(3.72, 1.12, at(T, 21.7, 22, into))
  items.forEach((o, i) => {
    const n = items.length, late = o.show ? 0 : (i % 9) * 0.012 - 0.06, v = clamp((go - late) / 0.5), k = soft(v)
    if (go <= 0) {
      if (!o.show) { o.hold.visible = false; return }
      const s = o.s, t = T - s.t - 0.06, sway = t > -0.2 ? ring(Math.max(0, t), 1.25, 2.6) * 0.075 * (i % 2 ? 1 : -1) : 0, lean = t > -0.2 ? ring(Math.max(0, t), 1.6, 3) * 0.16 : 0
      o.hold.visible = Math.abs(o.x - cam.position.x) < 26 && Math.abs(o.y - cam.position.y) < 18
      o.hold.rotation.set(lean, 0, sway)
      if (o.dark) { o.dark.visible = o.hold.visible; o.dark.position.set(o.x + 0.42 + Math.sin(sway) * o.h * 0.6, o.y - 0.5, 0.005); o.dark.rotation.z = sway }
      const l = 1 - Math.abs(lean) * 0.5; o.sh.userData.pic.material.color.setScalar(l)
      return
    }
    // on the ball: every screen looks outwards
    o.hold.visible = v > 0; if (o.dark) o.dark.visible = false
    o.sh.userData.straps.forEach((b) => { b.visible = false })
    const yy = 1 - ((i + 0.5) / n) * 2, a = i * 2.39996 + spin, r = Math.sqrt(1 - yy * yy)
    N.set(Math.cos(a) * r, yy, Math.sin(a) * r)
    const sc = (1.95 / Math.max(o.w, o.h * 1.35)) * (size / 3.72)
    // the others were waiting around the lens: they come past it on their way in
    const sx = o.show ? o.x : 4 * GX + Math.cos(i * 1.7) * 13, sy = o.show ? o.y : -GY + Math.sin(i * 1.7) * 9, sz = o.show ? 0.95 : 6 + (i % 5) * 2
    const from = o.show ? V.set(sx, sy, sz).clone().sub(V.set(HOME[0], HOME[1], 0)).clampLength(0, 24).add(V.set(HOME[0], HOME[1], 0)) : new THREE.Vector3(sx, sy, sz)
    const to = N.clone().multiplyScalar(size).add(V.set(HOME[0], HOME[1], 0)), mid = from.clone().lerp(to, 0.4).add(V.set(Math.sin(i * 2.1) * 3, 2.6 * Math.cos(i), o.show ? 5 : 3))
    o.hold.position.copy(from).multiplyScalar((1 - k) ** 2).addScaledVector(mid, 2 * k * (1 - k)).addScaledVector(to, k * k)
    M.lookAt(N, V.set(0, 0, 0), UP); Q.setFromRotationMatrix(M); OLD.setFromEuler(E.set(0, 0, 0)); o.hold.quaternion.slerpQuaternions(OLD, Q, k)
    o.sh.position.y = 0; const w = lerp(o.show ? 1 : 0.62, sc, back(k, 0.6)); o.hold.scale.setScalar(Math.max(0.001, w))
    const f = lerp(1, clamp(0.72 + N.z * 0.34, 0.5, 1), k); o.sh.userData.pic.material.color.setScalar(f); o.sh.userData.rim.material.color.setScalar(f)
  })
  const sp = items[1].sh.userData.pic.material.map, f = clamp(Math.floor((T - 16.95) * 30), 0, video.length - 1)
  if (sp.userData.f !== f) { sp.userData.f = f; sp.image.getContext('2d').drawImage(video[f], 0, 0, sp.image.width, sp.image.height); sp.needsUpdate = true }
}

const mix = document.createElement('canvas'); mix.width = W; mix.height = H
const sum = mix.getContext('2d')
window.strip = async (n, base = 1) => {
  const samples = steps(n / FPS, base)
  for (let k = 0; k < samples; k++) {
    const T = n / FPS + (k / samples) * (SHUTTER / FPS)
    pose(n / FPS < GATHER ? Math.min(T, GATHER - 1e-4) : T); renderer.render(scene, cam)
    sum.globalAlpha = 1 / (k + 1); sum.drawImage(renderer.domElement, 0, 0)
  }
  const b = await new Promise((r) => mix.toBlob(r, 'image/webp', 0.94)), a = new Uint8Array(await b.arrayBuffer())
  let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768))
  return btoa(s)
}
await document.fonts.load('900 100px "Outfit Variable"'); await document.fonts.load('500 100px "Outfit Variable"')
await build(); window.ready = true
