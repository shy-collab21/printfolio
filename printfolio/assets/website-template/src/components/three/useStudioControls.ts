import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { assets, type Figure } from '../../config/assets'

const resumeDelay = 800

type Playback = {
  cue: number
  visible: boolean
  input: 'mouse' | 'direct' | null
  until: number
  yaw: number
  pitch: number
  redraw: () => void
}

export function useStudioControls(id: Figure, host: RefObject<HTMLDivElement | null>) {
  const playback = useRef<Playback>({
    cue: -1, visible: false, input: null, until: 0, yaw: 0, pitch: 0, redraw: () => {},
  })
  const driver = useMemo(() => ({
    read: () => playback.current,
    bind(redraw: () => void) { playback.current.redraw = redraw },
    remember(yaw: number, pitch: number) {
      const state = playback.current
      state.yaw = yaw
      state.pitch = pitch
      state.input = null
    },
  }), [])
  const [enabled, setEnabled] = useState(false)
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null)

  useLayoutEffect(() => {
    const slot = host.current!
    const main = slot.closest('main')!
    const state = playback.current
    let inView = false
    function sync() {
      const cue = main.hasAttribute('data-motion') ? Number(slot.dataset.cue ?? 0) : -1
      setEnabled(cue === -1 || (inView && cue === 1))
      if (!inView || document.hidden || cue !== state.cue) {
        drag.current = null
        state.input = null
      }
      state.visible = inView && !document.hidden
      state.cue = cue
      state.redraw()
    }
    let lastX = -1
    let lastY = -1
    function follow(event: globalThis.PointerEvent) {
      if (event.pointerType !== 'mouse' || (event.clientX === lastX && event.clientY === lastY)) return
      lastX = event.clientX
      lastY = event.clientY
      if (!state.visible || state.cue !== 1 || drag.current) return
      // Use the whole chapter, including the poster outside the studio.
      const x = event.clientX / window.innerWidth * 2 - 1
      const y = event.clientY / window.innerHeight * 2 - 1
      state.input = 'mouse'
      state.until = performance.now() + resumeDelay
      state.yaw = x * Math.PI * 0.42
      state.pitch = assets[id].model.motion === 'swing' ? Math.max(-0.13, y * 0.38) : y * 0.32
    }
    const attributes = new MutationObserver(sync)
    attributes.observe(slot, { attributeFilter: ['data-cue'] })
    attributes.observe(main, { attributeFilter: ['data-motion'] })
    const viewport = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    viewport.observe(slot)
    window.addEventListener('pointermove', follow, { passive: true })
    document.addEventListener('visibilitychange', sync)
    return () => {
      attributes.disconnect()
      viewport.disconnect()
      window.removeEventListener('pointermove', follow)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [host, id])

  function rotate(horizontal: number, vertical: number) {
    const state = playback.current
    const limit = assets[id].model.motion === 'swing' ? [-0.13, 0.53] : [-0.44, 0.43]
    state.input = 'direct'
    state.until = drag.current ? Infinity : performance.now() + resumeDelay
    state.yaw = (state.yaw + horizontal) % (2 * Math.PI)
    state.pitch = Math.max(limit[0], Math.min(limit[1], state.pitch + vertical))
    state.redraw()
  }

  function reset() {
    playback.current.yaw = playback.current.pitch = 0
    rotate(0, 0)
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    // With motion paused, mouse users can still turn the model deliberately.
    if (event.pointerType === 'mouse' && playback.current.cue === 1) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId }
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const last = drag.current
    if (last?.pointer !== event.pointerId) return
    rotate((event.clientX - last.x) * 2 * Math.PI / event.currentTarget.clientWidth,
      event.pointerType === 'touch' ? 0 : (event.clientY - last.y) * 0.008)
    last.x = event.clientX
    last.y = event.clientY
  }
  function stop() {
    drag.current = null
    playback.current.until = performance.now() + resumeDelay
  }

  return { driver, enabled, reset, rotate, start, move, stop }
}
