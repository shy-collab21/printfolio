import { useLayoutEffect, useState } from 'react'
import { chapters, type ChapterId } from '../config/chapters'

export function useActiveChapter() {
  const [active, setActive] = useState<ChapterId | null>('hero')

  useLayoutEffect(() => {
    const sections = chapters.map(({ id }) => ({ id, node: document.getElementById(id)! }))
    const credits = document.querySelector('footer')!
    // On direct entry the browser may look for the fragment before React mounts.
    if (location.hash && !window.scrollY) {
      const target = sections.find(({ id }) => id === location.hash.slice(1))
      target?.node.scrollIntoView({ behavior: 'instant' })
    }
    // Measure once per frame, including history restoration and jumps over chapters.
    function update() {
      frame = 0
      // Switch themes at the midpoint between anchors.
      const current = sections.findLast(({ node }, index) => {
        const previous = sections[index - 1]?.node
        if (!previous) return true
        // Hide the header mark as soon as the central mark begins to appear.
        const threshold = node.id === 'finale' ? 0.2 : 0.5
        return window.scrollY >= previous.offsetTop + (node.offsetTop - previous.offsetTop) * threshold
      })
      const inCredits = credits.getBoundingClientRect().top <= window.innerHeight / 2
      setActive(inCredits ? null : current?.id ?? 'hero')
    }
    let frame = 0
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    window.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return active
}
