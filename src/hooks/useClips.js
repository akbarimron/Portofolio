import { useReducedMotion } from 'motion/react'

// Whether short clips may play: not for visitors who asked their system for less motion or their
// browser for less data. They keep the still picture.
export default function useClips() {
  const reduce = useReducedMotion()
  return !reduce && !(typeof navigator !== 'undefined' && navigator.connection?.saveData)
}
