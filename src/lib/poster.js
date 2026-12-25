import { images } from '../data/images'
import { toEmbed } from './embed'

// The picture that stands for a work: its own still, or the poster of its video.
// `hq` marks the videos YouTube has no full-size poster for.
export const posterOf = (item) => {
  const key = item.thumb ?? item.image
  if (key) return { src: images[key] }
  const at = `https://i.ytimg.com/vi/${toEmbed(item.url)?.id}`
  return { src: `${at}/${item.hq ? 'hqdefault' : 'maxresdefault'}.jpg`, fallback: `${at}/hqdefault.jpg` }
}
