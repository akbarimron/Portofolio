// A small 3D kit for 2D canvases: a real camera, boxes, and lettering laid on flat faces.
// Points are [x, y, z] with y up. Things are drawn back to front (painter's order).

// Returns a projector: p -> { x, y, k, z }. `k` = pixels per unit at that depth, `z` = towards the lens.
export function camera({ yaw = 0, pitch = 0, dist = 5, target = [0, 1.4, 0], zoom = 1, w, h, shift = [0, 0] }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), f = Math.min(w, h) * zoom
  const project = (p) => {
    const x = p[0] - target[0], y = p[1] - target[1], z = p[2] - target[2]
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp
    const k = f / Math.max(0.3, dist - z2)
    return { x: w / 2 + x1 * k + shift[0] * w, y: h / 2 - y2 * k + shift[1] * h, k, z: z2 }
  }
  project.dist = dist
  project.eye = [target[0] + dist * cp * sy, target[1] + dist * sp, target[2] + dist * cp * cy]
  return project
}

export const paint = (parts) => parts.sort((a, b) => a.z - b.z).forEach((p) => p.fn())

export function poly(ctx, pts, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (const p of pts) ctx.lineTo(p.x, p.y)
  ctx.closePath()
  ctx.fill()
}

// A box standing on `at`, `size` = [half width, height, half depth], `tones` = [top, x sides, z sides].
export function block(ctx, cam, [x, y, z], [sx, sy, sz], tones, outline) {
  const eye = cam.eye, c = [[x - sx, z - sz], [x + sx, z - sz], [x + sx, z + sz], [x - sx, z + sz]]
  const top = c.map(([a, b]) => cam([a, y + sy, b]))
  const wall = (i, j, tone) => poly(ctx, [top[i], top[j], cam([c[j][0], y, c[j][1]]), cam([c[i][0], y, c[i][1]])], tone)
  if (sy > 0.01) {
    if (eye[2] < z - sz) wall(0, 1, tones[2])
    if (eye[2] > z + sz) wall(2, 3, tones[2])
    if (eye[0] < x - sx) wall(3, 0, tones[1])
    if (eye[0] > x + sx) wall(1, 2, tones[1])
  }
  poly(ctx, top, tones[0])
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 2.5; ctx.stroke() }
}

// Text lying on a face: starts at `o`, runs along `right`, lines go along `down` (unit vectors).
export function faceText(ctx, cam, text, o, right, down, size, color, { weight = 800, align = 'left' } = {}) {
  const at = (v) => cam([o[0] + v[0], o[1] + v[1], o[2] + v[2]])
  const p = cam(o), a = at(right), b = at(down)
  ctx.save()
  ctx.transform((a.x - p.x) / 100, (a.y - p.y) / 100, (b.x - p.x) / 100, (b.y - p.y) / 100, p.x, p.y)
  ctx.font = `${weight} ${size * 100}px "Outfit Variable", sans-serif`
  ctx.textBaseline = 'top'; ctx.textAlign = align; ctx.fillStyle = color
  ctx.fillText(text, 0, 0)
  ctx.restore()
}
