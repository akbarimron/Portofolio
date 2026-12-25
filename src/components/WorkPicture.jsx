import { useEffect, useRef, useState } from 'react'
import SafeImage from './ui/SafeImage'
import useClips from '../hooks/useClips'
import { posterOf } from '../lib/poster'

// The picture of one video work. While `live` it moves: a few silent seconds of the real video
// (`clip` in data/creative.js, cut by tools/film/loops.sh) on top of the poster. The clip is fetched
// only once the work has been live for a moment, so scrolling past costs nothing. A clip that can't
// play leaves the poster; one that stops keeps its last frame, so nothing jumps back.
export default function WorkPicture({ item, live = false, className = '', imgClassName = '' }) {
  const video = useRef(null)
  const may = useClips()
  const [wanted, setWanted] = useState(false)
  const [ready, setReady] = useState(false)
  const on = live && may && !!item.clip

  useEffect(() => {
    if (!on) { video.current?.pause(); return undefined }
    const id = setTimeout(() => setWanted(true), 220)
    return () => clearTimeout(id)
  }, [on])
  useEffect(() => { if (on && wanted) video.current?.play().catch(() => {}) }, [on, wanted])

  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <SafeImage {...posterOf(item)} alt="" className="h-full w-full" imgClassName={imgClassName} />
      {wanted && (
        <video ref={video} src={item.clip} muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover ${ready ? 'opacity-100' : 'opacity-0'} ${imgClassName}`} />
      )}
    </span>
  )
}
