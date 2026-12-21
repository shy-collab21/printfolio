// Only downward gestures are owned here. ScrollTrigger still reads the real scroll position.
export function bindChapterPaging(root: HTMLElement) {
  const stops = [...root.querySelectorAll<HTMLElement>('section'), document.querySelector('footer')!]
  const events = new AbortController()
  const { signal } = events
  let target = -1
  let queued = 0
  let frame = 0
  let timer = 0
  let wheelTime = -Infinity
  let wheelStart = -Infinity
  let lastDelta = 0
  let peak = 0
  let touch: { x: number; y: number; dragging: boolean } | undefined

  function cancel() {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    frame = queued = 0
    target = -1
    wheelTime = -Infinity
    touch = undefined
  }

  function next() {
    if (target !== -1) {
      if (target + queued < stops.length - 1) queued++
      return
    }
    target = stops.findIndex(stop => stop.offsetTop > scrollY + 1)
  }

  function settle() {
    if (target < 0 || frame) return
    const from = scrollY
    if (Math.abs(stops[target].offsetTop - from) < 1 && !queued) {
      target = -1
      return
    }
    const start = performance.now()
    const fullDuration = stops[target].id === 'finale' ? 4000 : 960
    const duration = Math.max(180, fullDuration * Math.abs(stops[target].offsetTop - from) / innerHeight)
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const end = stops[target].offsetTop
      scrollTo(0, from + (end - from) * t * t * (3 - 2 * t))
      if (t < 1) {
        frame = requestAnimationFrame(tick)
        return
      }
      frame = 0
      if (queued) {
        queued--
        target++
        settle()
      } else {
        target = -1
      }
    }
    frame = requestAnimationFrame(tick)
  }

  function follow(distance: number) {
    if (target < 0 || frame) return
    scrollTo(0, Math.min(stops[target].offsetTop, scrollY + distance))
  }

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || event.defaultPrevented) return
    if (event.target instanceof Element && event.target.closest(':popover-open')) return
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return
    if (event.deltaY < 0) {
      cancel()
      return
    }
    if (!event.cancelable) return
    event.preventDefault()
    const now = event.timeStamp
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
    const gap = now - wheelTime
    // A quiet gap or a fresh acceleration after decay indicates a new trackpad stroke.
    const renewed = now - wheelStart > 130 && lastDelta < peak * 0.5 &&
      delta > Math.max(5, lastDelta * 1.7)
    if (gap > 150 || renewed) {
      clearTimeout(timer)
      if (target >= 0 && !frame) settle()
      next()
      wheelStart = now
      peak = 0
    }
    peak = Math.max(peak, delta)
    lastDelta = delta
    wheelTime = now
    // Clamp individual spikes so a large wheel event still shows the transition.
    if (!frame && target >= 0) {
      follow(Math.min(delta, innerHeight * 0.14))
      clearTimeout(timer)
      timer = window.setTimeout(settle, 85)
    }
  }

  function start(event: TouchEvent) {
    if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest(':popover-open'))) {
      cancel()
      return
    }
    const point = event.touches[0]
    touch = { x: point.clientX, y: point.clientY, dragging: false }
  }
  function move(event: TouchEvent) {
    if (!touch || !event.cancelable || event.touches.length !== 1) return
    const point = event.touches[0]
    const dy = touch.y - point.clientY
    if (!touch.dragging) {
      const dx = Math.abs(point.clientX - touch.x)
      if (Math.max(dx, Math.abs(dy)) < 4) return
      if (dx >= Math.abs(dy) || dy < 0) {
        cancel()
        return
      }
      touch.dragging = true
      clearTimeout(timer)
      if (target >= 0 && !frame) settle()
      next()
    }
    event.preventDefault()
    touch.y = point.clientY
    if (dy < 0) {
      // The browser cannot resume native panning halfway through a captured touch.
      const current = touch
      cancel()
      touch = current
      scrollBy(0, dy)
    } else if (target === -1) {
      scrollBy(0, dy)
    } else {
      follow(dy)
    }
  }
  function end() {
    if (touch?.dragging) settle()
    touch = undefined
  }

  window.addEventListener('wheel', wheel, { passive: false, signal })
  window.addEventListener('touchstart', start, { passive: true, signal })
  window.addEventListener('touchmove', move, { passive: false, signal })
  window.addEventListener('touchend', end, { signal })
  window.addEventListener('touchcancel', cancel, { signal })
  window.addEventListener('keydown', cancel, { signal })
  window.addEventListener('click', cancel, { capture: true, signal })
  window.addEventListener('popstate', cancel, { signal })
  window.addEventListener('hashchange', cancel, { signal })
  window.addEventListener('blur', cancel, { signal })
  return () => {
    events.abort()
    cancel()
  }
}
