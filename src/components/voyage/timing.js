// Easing helpers and scroll moments of the voyage. Kept apart from world.js so the section itself
// does not pull three.js into the first download; only the 3D stage needs it.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
export const mix = (a, b, t) => a + (b - a) * t

// moments on the same 0..1 scale
export const T = {
  drop: [0.02, 0.13], // the bar climbs, sea fills the screen
  roof: [0.395, 0.445], // wheelhouse roof lifts for the camera
  shut: [0.468, 0.505], // and closes again above it
  heal: [0.62, 0.76], // corals get their colour back
  bond: [0.76, 0.86], // ions settle into the lattice
  drain: [0.87, 0.925], // the bar falls, back to paper
  open: [0.94, 0.995], // controller opens up
}
