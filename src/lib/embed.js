// Mengubah URL biasa (yang ditempel dari browser) menjadi sematan.
// Hasil: { kind: 'video' | 'tall', src, poster? } atau null jika situs tidak dikenali.
//   video = bingkai 16:9 (YouTube, Vimeo, Google Drive)
//   tall  = bingkai potret (Instagram, TikTok)
// rel=0: suggestions only from the same channel; playsinline: no forced fullscreen on iPhone.
// `origin` tells YouTube which site embeds the player: without it (and without a Referer
// header, which some in-app and privacy browsers strip) the player shows "Error 153".
const origin = typeof window === 'undefined' ? '' : `&origin=${encodeURIComponent(window.location.origin)}`
const yt = (id) =>
  id ? { kind: 'video', id, src: `https://www.youtube.com/embed/${id}?rel=0&playsinline=1${origin}`, poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, watch: `https://www.youtube.com/watch?v=${id}` } : null

// The embed URL that starts playing at once (used after the visitor clicked a work).
export const autoplay = (src) => src + (src.includes('?') ? '&' : '?') + 'autoplay=1'

export function toEmbed(raw) {
  if (!raw) return null
  // a video file served by this site (public/): played with <video>; poster = <name>-poster.webp
  if (/^\/[\w\-/.]+\.(mp4|webm)$/i.test(raw)) return { kind: 'file', src: raw, poster: raw.replace(/\.\w+$/, '-poster.webp') }
  let u
  try { u = new URL(raw) } catch { return null }
  const host = u.hostname.replace(/^(www|m)\./, '')

  if (host === 'youtu.be') return yt(u.pathname.split('/')[1])
  if (host.endsWith('youtube.com')) {
    if (u.pathname === '/watch') return yt(u.searchParams.get('v'))
    const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)
    return m ? yt(m[1]) : null
  }

  if (host === 'instagram.com') {
    const m = u.pathname.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/)
    if (!m) return null
    const type = m[1] === 'reels' ? 'reel' : m[1]
    return { kind: 'tall', src: `https://www.instagram.com/${type}/${m[2]}/embed/` }
  }

  if (host === 'drive.google.com') {
    const m = u.pathname.match(/\/file\/d\/([\w-]+)/)
    return m ? { kind: 'video', src: `https://drive.google.com/file/d/${m[1]}/preview` } : null
  }

  if (host === 'vimeo.com') {
    const m = u.pathname.match(/\/(\d+)/)
    return m ? { kind: 'video', src: `https://player.vimeo.com/video/${m[1]}` } : null
  }

  if (host === 'tiktok.com') {
    const m = u.pathname.match(/\/video\/(\d+)/)
    return m ? { kind: 'tall', src: `https://www.tiktok.com/embed/v2/${m[1]}` } : null
  }

  return null
}
