import { useEffect, useMemo, useRef, useState } from 'react'
import useClips from '../hooks/useClips'
import { images } from '../data/images'

const stillsOf = (p) => {
  const shots = (p.shots ?? []).filter((s) => s.image && images[s.image]).map((s) => s.image)
  return [...new Set([p.image, ...shots])].filter((k) => images[k]).slice(0, 5)
}

// The screen of one project. At rest it shows the cover. While `live` it plays: a silent clip when
// there is one, otherwise the real screenshots, each wiped in over the last.
export default function ProjectScreen({ project: p, live, eager = false, className = '' }) {
  const stills = useMemo(() => stillsOf(p), [p])
  const [n, setN] = useState(0)
  const [ready, setReady] = useState(false)
  const video = useRef(null)
  const clip = useClips() ? p.clip : undefined

  useEffect(() => {
    if (!live) { setN(0); return undefined }
    if (clip || stills.length < 2) return undefined
    const id = setInterval(() => setN((v) => v + 1), 2100)
    return () => clearInterval(id)
  }, [live, clip, stills.length])

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (live) v.play().catch(() => {}) // refused in low power mode: the cover stays
    else v.pause()
  }, [live])

  const now = n % stills.length, last = (n - 1 + stills.length) % stills.length
  const tall = (k) => /penaguru-(?!cover)/.test(k)
  const pic = (k, extra = '') => (
    <img key={k + extra} src={images[k]} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false"
      className={`absolute inset-0 h-full w-full ${tall(k) ? 'object-contain' : 'object-cover'} ${extra}`} />
  )

  return (
    <div className={`relative isolate overflow-hidden bg-mist ${className}`}>
      {n > 0 && pic(stills[last])}
      {pic(stills[now], n > 0 ? 'wipe-in' : '')}
      {clip && (
        <video ref={video} src={live || ready ? clip : undefined} muted loop playsInline preload="none" aria-hidden="true" onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${live && ready ? 'opacity-100' : 'opacity-0'}`} />
      )}
    </div>
  )
}
