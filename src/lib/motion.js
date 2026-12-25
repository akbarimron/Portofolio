// Motion identity: things have weight. One decelerating curve, three durations, short staggers.
// What moves is chosen by what the thing is: signs swing, plates slide, paper wipes, text lifts.
export const ease = [0.05, 0.7, 0.1, 1]
export const easeOut = [0.5, 0, 1, 0.6]
export const dur = { quick: 0.2, base: 0.55, slow: 1 }
export const step = 0.06

const full = 'inset(-20% -20% -20% -20%)'
const go = (delay, duration = 0.8) => ({ duration, ease, delay })

export const kinds = {
  // text and rows: pulled up from behind an edge
  lift: { hidden: { y: 56, clipPath: 'inset(-20% -20% 100% -20%)' }, show: (d = 0) => ({ y: 0, clipPath: full, transition: go(d) }) },
  // things that hang: drop in and settle like a pendulum
  swing: {
    hidden: { y: -70, rotate: -7, opacity: 0 },
    show: (d = 0) => ({ y: 0, rotate: [-7, 3.6, -1.6, 0.5, 0], opacity: 1, transition: { y: go(d, 0.6), opacity: { duration: 0.2, delay: d }, rotate: { duration: 1.6, delay: d, ease: 'easeInOut' } } }),
  },
  // rows and plates: pushed in from the side
  slide: { hidden: { x: -90, opacity: 0 }, show: (d = 0) => ({ x: 0, opacity: 1, transition: go(d, 0.7) }) },
  slideRight: { hidden: { x: 90, opacity: 0 }, show: (d = 0) => ({ x: 0, opacity: 1, transition: go(d, 0.7) }) },
  // pictures: uncovered along one edge
  wipe: { hidden: { clipPath: 'inset(0% 100% 0% 0%)' }, show: (d = 0) => ({ clipPath: 'inset(0% 0% 0% 0%)', transition: go(d, 0.95) }) },
  drop: { hidden: { clipPath: 'inset(0% 0% 100% 0%)' }, show: (d = 0) => ({ clipPath: 'inset(0% 0% 0% 0%)', transition: go(d, 0.95) }) },
}

export const viewport = { once: true, margin: '0px 0px -8% 0px' }

// Stagger delay is capped so a long list never exceeds ~0.4s total.
export const at = (i) => Math.min(i, 6) * step
