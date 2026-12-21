import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Figure } from '../../config/assets'
import styles from './Studio.module.css'

type CanvasComponent = typeof import('./StudioCanvas').default

// Keep renderer, network and parsing failures local to the preview.
class PreviewBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export function Studio({ id }: { id: Figure }) {
  const host = useRef<HTMLDivElement>(null)
  const [StudioCanvas, setStudioCanvas] = useState<CanvasComponent | null>(null)
  const [lost, setLost] = useState(false)

  useEffect(() => {
    const section = host.current!.closest('section')!
    const previous = section.previousElementSibling as HTMLElement
    // Start preparing the next studio as soon as we leave the previous anchor.
    // The sticky stage itself can intersect the viewport on the untouched hero.
    function prepare() {
      if (window.scrollY <= previous.offsetTop || window.scrollY >= section.offsetTop + section.offsetHeight) return
      // Begin decoding before React mounts the canvas and creates its WebGL context.
      import('./StudioCanvas').then(module => {
        module.prepareModel(id)
        setStudioCanvas(() => module.default)
      }).catch(() => setLost(true))
      cleanup()
    }
    function cleanup() {
      window.removeEventListener('scroll', prepare)
      window.removeEventListener('resize', prepare)
    }
    window.addEventListener('scroll', prepare, { passive: true })
    window.addEventListener('resize', prepare)
    prepare()
    return cleanup
  }, [id])

  return (
    <div className={styles.slot} data-studio="" data-reveal="" ref={host}>
      {StudioCanvas && !lost && (
        <PreviewBoundary>
          <StudioCanvas host={host} id={id} onLost={() => setLost(true)} />
        </PreviewBoundary>
      )}
    </div>
  )
}
