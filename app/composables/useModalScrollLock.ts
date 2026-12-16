import { watch, onBeforeUnmount, type Ref } from 'vue'

/**
 * Locks root viewport scrolling (html + body) while a modal is open
 * and compensates for scrollbar width to prevent horizontal layout shift.
 */
export function useModalScrollLock(isOpen: Ref<boolean>) {
  let lockedByInstance = false

  const setLocked = (locked: boolean) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    const html = document.documentElement
    const body = document.body

    if (locked && !lockedByInstance) {
      const scrollbarGap = Math.max(0, window.innerWidth - html.clientWidth)
      lockedByInstance = true
      html.style.overflow = 'hidden'
      body.style.overflow = 'hidden'
      if (scrollbarGap > 0) {
        html.style.paddingRight = `${scrollbarGap}px`
      }
    } else if (!locked && lockedByInstance) {
      lockedByInstance = false
      html.style.overflow = ''
      html.style.paddingRight = ''
      body.style.overflow = ''
    }
  }

  watch(isOpen, (open) => setLocked(open), { immediate: true })

  onBeforeUnmount(() => {
    setLocked(false)
  })
}
