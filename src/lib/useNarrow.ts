import { useSyncExternalStore } from 'react'

const mq = typeof matchMedia === 'undefined' ? null : matchMedia('(max-width: 899px)')
/** true on phones / small tablets in portrait. */
export function useNarrow() {
  return useSyncExternalStore(
    (cb) => {
      mq?.addEventListener('change', cb)
      return () => mq?.removeEventListener('change', cb)
    },
    () => !!mq?.matches,
    () => false,
  )
}
export const isNarrow = () => !!mq?.matches
