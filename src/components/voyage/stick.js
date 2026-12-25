import * as THREE from 'three'

// The Aragonica controller, modelled from the photo of the real one (units: cm).
// Face points to +Z. `set(open)` pulls the layers apart: 0 closed, 1 fully open.
const HALF = [[5, 4.4], [6.5, 3.7], [7.5, 2.1], [8.5, -1.5], [8.6, -3.3], [7.6, -4.6], [6.2, -4.8], [4.9, -4], [3.6, -2.5]]
const PAD = 1.28
const LEFT = [-5, 2], RIGHT = [5, 2], STICKS = [[-5.9, -1.5], [5.9, -1.5]]
const around = ([x, y]) => [[x, y + PAD], [x - PAD, y], [x + PAD, y], [x, y - PAD]]

function outline(k = 1) {
  const s = new THREE.Shape(), pts = [...HALF, ...HALF.map(([x, y]) => [-x, y]).reverse()]
  pts.forEach(([x, y], i) => (i ? s.lineTo(x * k, y * k) : s.moveTo(x * k, y * k)))
  s.closePath()
  return s
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p }
const phong = (color, specular = '#333338', shininess = 26) => new THREE.MeshPhongMaterial({ color, specular, shininess })
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o }

function nameplate() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256
  const x = c.getContext('2d'); x.fillStyle = '#8f8c8a'; x.textAlign = 'center'
  x.font = '800 118px "Outfit Variable", sans-serif'; x.fillText('ARAGONICA', 512, 118)
  x.font = '700 78px "Outfit Variable", sans-serif'; x.fillText('EXPEDITION', 512, 208)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.55), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))
}

export function buildStick() {
  const root = new THREE.Group(), shell = phong('#262529')
  const layer = { base: new THREE.Group(), inner: new THREE.Group(), lid: new THREE.Group(), keys: new THREE.Group() }
  root.add(...Object.values(layer))

  layer.base.add(mesh(new THREE.ExtrudeGeometry(outline(), { depth: 1.5, bevelThickness: 0.28, bevelSize: 0.22, bevelSegments: 2 }), shell, 0, 0, -1.9))

  const top = outline()
  ;[...around(LEFT), ...around(RIGHT)].forEach(([x, y]) => top.holes.push(hole(x, y, 0.64)))
  STICKS.forEach(([x, y]) => top.holes.push(hole(x, y, 1.32)))
  layer.lid.add(mesh(new THREE.ExtrudeGeometry(top, { depth: 0.5, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 2, curveSegments: 18 }), shell, 0, 0, 0.15))
  const plate = nameplate(); plate.position.set(0, 0.15, 0.87); layer.lid.add(plate)
  const sw = mesh(new THREE.BoxGeometry(0.95, 1.35, 0.25), phong('#1b1a1d'), 0, 3.05, 0.9); layer.lid.add(sw)
  const rock = mesh(new THREE.BoxGeometry(0.62, 0.95, 0.24), phong('#3a393e', '#77777d'), 0, 3.05, 1.05); rock.rotation.x = 0.22; layer.lid.add(rock)

  const key = new THREE.LatheGeometry([[0, 0], [0.56, 0], [0.56, 0.62], [0.5, 0.72], [0, 0.74]].map(([a, b]) => new THREE.Vector2(a, b)), 22).rotateX(Math.PI / 2)
  const paint = { w: phong('#f3f1ea', '#aaaaaa', 40), g: phong('#1f9d55', '#9fd3b5', 40), b: phong('#1769d0', '#a9c8f0', 40), y: phong('#f4c318', '#fff0b0', 40), r: phong('#dc2a2f', '#f3b0b0', 40) }
  around(LEFT).forEach(([x, y]) => layer.keys.add(mesh(key, paint.w, x, y, 0.45)))
  around(RIGHT).forEach(([x, y], i) => layer.keys.add(mesh(key, [paint.g, paint.b, paint.y, paint.r][i], x, y, 0.45)))
  const rubber = phong('#1d1c1f', '#2a2a2d', 8), sticks = []
  STICKS.forEach(([x, y]) => {
    const s = new THREE.Group(); s.position.set(x, y, 0.35)
    s.add(mesh(new THREE.SphereGeometry(1.14, 24, 14), rubber), mesh(new THREE.CylinderGeometry(0.42, 0.6, 1.3, 18).rotateX(Math.PI / 2), rubber, 0, 0, 1.2))
    const cap = mesh(new THREE.SphereGeometry(0.98, 24, 14), rubber, 0, 0, 1.95); cap.scale.z = 0.5; s.add(cap)
    sticks.push(s); layer.keys.add(s)
  })

  // inside: ESP32 board, 18650 cell, charger board and a few wires
  const pcb = mesh(new THREE.BoxGeometry(5.4, 2.7, 0.16), phong('#17181c', '#3a3d45'), 0.2, 0.5, -0.2)
  const can = mesh(new THREE.BoxGeometry(1.8, 1.9, 0.32), phong('#c4c8cc', '#ffffff', 90), 1.5, 0.5, 0.02)
  const usb = mesh(new THREE.BoxGeometry(0.8, 0.9, 0.34), phong('#b9bdc2', '#ffffff', 90), -2.4, 0.5, 0.02)
  const pin = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 0.42), phong('#e0b648', '#fff3c4', 80), 30), o = new THREE.Object3D()
  for (let i = 0; i < 30; i++) { o.position.set(-2.15 + (i % 15) * 0.335, i < 15 ? 1.7 : -0.7, -0.05); o.updateMatrix(); pin.setMatrixAt(i, o.matrix) }
  const cell = mesh(new THREE.CylinderGeometry(0.88, 0.88, 6.4, 26).rotateZ(Math.PI / 2), phong('#2f8f6b', '#b5e0cd', 50), 0, -1.75, -0.7)
  const cap2 = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 16).rotateZ(Math.PI / 2), phong('#d5d8db', '#ffffff', 90), 3.28, -1.75, -0.7)
  const tp = mesh(new THREE.BoxGeometry(2.4, 1.6, 0.12), phong('#1c57b8', '#8fb2ea'), -4.9, 0.6, -0.5)
  layer.inner.add(pcb, can, usb, pin, cell, cap2, tp)
  const wire = (pts, c) => layer.inner.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 26, 0.075, 6), phong(c, '#888888', 30)))
  wire([[-3.2, -1.75, -0.4], [-4.4, -1.2, 0.3], [-4.6, 0, -0.35]], '#d23c07')
  wire([[3.3, -1.75, -0.5], [4.3, -0.6, 0.5], [2.9, 0.7, -0.1]], '#1b1611')
  wire([[-1.6, 1.7, 0.1], [-3, 2.8, 0.5], [-5, 2, 0.35]], '#f4c318')
  wire([[1.8, 1.7, 0.1], [3.2, 2.9, 0.5], [5, 2, 0.35]], '#1769d0')
  wire([[2.2, -0.7, 0.1], [4.2, -0.2, 0.6], [5.7, -1.4, 0.2]], '#1f9d55')
  wire([[-1.8, -0.7, 0.1], [-4, -0.3, 0.6], [-5.7, -1.4, 0.2]], '#f3f1ea')
  layer.inner.visible = false

  return {
    root,
    set(open, lean = 0, tilt = 0) {
      layer.inner.visible = open > 0.004
      layer.base.position.z = -open * 3.4
      layer.inner.position.z = -open * 0.4
      layer.lid.position.z = open * 3
      layer.keys.position.z = open * 5.2
      sticks.forEach((s) => s.rotation.set(-tilt * 0.4, lean * 0.4, 0))
    },
  }
}
