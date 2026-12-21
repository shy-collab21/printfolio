import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'
import { bindChapterPaging } from './chapterPaging'
import type { ChapterId } from '../config/chapters'

import { logoTimeline } from './logoTimeline'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const full = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
const spiderWindow = 'polygon(16% 19%, 75% 37%, 63% 82%, 10% 64%)'

function bindTilt(plane: HTMLElement) {
  const options = { duration: 0.48, ease: 'power3.out' }
  gsap.set(plane, { transformPerspective: 1200 })
  const pitch = gsap.quickTo(plane, 'rotationX', options)
  const yaw = gsap.quickTo(plane, 'rotationY', options)
  const roll = gsap.quickTo(plane, 'rotation', options)
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || window.scrollY > window.innerHeight) return
    const x = event.clientX / window.innerWidth - 0.5
    pitch((0.5 - event.clientY / window.innerHeight) * 20)
    yaw(x * 26)
    roll(x * 6)
  }
  function reset() {
    pitch(0)
    yaw(0)
    roll(0)
  }
  window.addEventListener('pointermove', move)
  document.documentElement.addEventListener('pointerleave', reset)
  window.addEventListener('blur', reset)
  return () => {
    window.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', reset)
    window.removeEventListener('blur', reset)
  }
}

function createSequence(root: HTMLElement, { portrait, tablet, wide }: Record<string, boolean>) {
  const bearExit = portrait
    ? 'polygon(20% 35%, 80% 26%, 83% 63%, 15% 72%)'
    : 'polygon(27% 32%, 73% 24%, 76% 63%, 23% 73%)'
  function part(id: ChapterId, name: string) {
    return root.querySelector<HTMLElement>(`#${id} [data-${name}]`)!
  }
  const bear = part('bear', 'stage')
  const spider = part('spider', 'stage')
  const finale = part('finale', 'stage')
  const bearFrame = part('bear', 'frame')
  const spiderFrame = part('spider', 'frame')
  const revealDuration = 0.115
  const stagger = 0.027
  const captions = root.querySelectorAll('section:not(#hero) [data-reveal]')
  // Set the pre-roll explicitly so a refresh or a jump into the middle also hides future text.
  gsap.set(captions, { opacity: 0, yPercent: 30 })
  gsap.set(root.querySelectorAll('h2 [data-reveal]'), { yPercent: 110 })
  gsap.set(bear, { clipPath: full, '--opening': 0, '--expansion': 0 })
  gsap.set(spider, { clipPath: 'polygon(18% 41%, 65% 53%, 65% 53%, 18% 41%)' })
  gsap.set(finale, { opacity: 0 })
  gsap.set(bearFrame, {
    scale: portrait ? 1.65 : 2.15,
    // The portrait crop brings the face closer to center on narrow phones.
    xPercent: portrait && !tablet ? -4 : wide ? -26 : -16,
    yPercent: portrait ? -48 : 17,
    transformOrigin: portrait ? '56% 32%' : '69% 32%',
  })
  gsap.set(spiderFrame, {
    scale: 2.1, xPercent: portrait ? -8 : 5, yPercent: portrait ? -63 : -4,
    transformOrigin: portrait ? '50% 54%' : '36% 54%',
  })
  // Each chapter transition occupies one timeline unit.
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: root, start: 'top top', endTrigger: '#finale', end: 'top top',
      scrub: true,
    },
  })
  function reveal(id: 'bear' | 'spider', finish: number) {
    const elements = root.querySelectorAll(`#${id} [data-reveal]`)
    // Keep the product cue at its original scroll position, independent of copy length.
    const start = finish - 0.223
    // Slide the studio in with the first title line, without a separate camera move.
    const studio = root.querySelector(`#${id} [data-studio]`)
    if (studio) {
      gsap.set(studio, { attr: { 'data-cue': 0 } })
      tl.set(studio, { attr: { 'data-cue': 1 } }, start)
        .set(studio, { attr: { 'data-cue': 2 } }, finish + 0.06)
    }
    tl.to(elements, {
      // A refresh at a deep link can resolve percentage translations to pixels.
      opacity: 1, y: 0, yPercent: 0, ease: 'power2.out', duration: revealDuration,
      stagger: (index, element) => (element === studio ? 0 : index) * stagger,
    }, start)
  }

  tl.set(root.querySelector('#hero a'), { pointerEvents: 'none' }, 0.15)
  // Keep the external link out of hit testing and tab order behind adjacent posters.
  for (const [id, start, end] of [['spider', 0.8, 1.25], ['bear', 1.8, 2.11]] as const) {
    const credit = root.querySelector('#' + id + ' a')
    if (!credit) continue
    gsap.set(credit, { visibility: 'hidden' })
    tl.set(credit, { visibility: 'visible' }, start)
      .set(credit, { visibility: 'hidden' }, end)
  }
  const backToTop = root.querySelector('#finale a')
  gsap.set(backToTop, { pointerEvents: 'none' })
  tl.set(backToTop, { pointerEvents: 'auto' }, 2.97)

  // The poster leaves before the second, independent aperture opens.
  tl.to(part('hero', 'copy'), { opacity: 0, yPercent: -12, duration: 0.16 }, 0)
    .to(part('hero', 'frame'), {
      xPercent: -108, scale: 0.42, rotation: -12, rotationY: -32,
      duration: 0.35, ease: 'power1.in',
    }, 0)
    .fromTo(part('hero', 'picture'), { clipPath: full }, {
      clipPath: 'polygon(52% 0%, 61% 42%, 53% 100%, 46% 65%)',
      duration: 0.35, ease: 'power1.in',
    }, 0)
    .to(part('hero', 'frame'), { opacity: 0, duration: 0.08 }, 0.27)
    .to(spider, { clipPath: spiderWindow, duration: 0.2, ease: 'power2.out' }, 0.26)
    .to(spider, { clipPath: full, duration: 0.38, ease: 'sine.inOut' }, 0.46)
    .to(spiderFrame, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.51, ease: 'sine.inOut' }, 0.34)
  reveal('spider', 0.99)

  tl.to(part('spider', 'copy'), { opacity: 0, xPercent: 12, duration: 0.19 }, 1.06)
    .to(bear, { '--opening': 1, duration: 0.24, ease: 'power2.out' }, 1.08)
    .to(bear, { '--expansion': 1, duration: 0.51, ease: 'sine.inOut' }, 1.32)
    .set(bear, { maskImage: 'none' }, 1.83)
    .to(bearFrame, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.7, ease: 'sine.inOut' }, 1.1)
  reveal('bear', 1.99)

  // The finale is underneath the bear. Uncover it by folding the warm stage away.
  tl.to(finale, { opacity: 1, duration: 0.05 }, 1.9)
    .to(part('bear', 'copy'), { opacity: 0, xPercent: -12, duration: 0.1 }, 2.01)
    .to(bear, { clipPath: bearExit, duration: 0.15, ease: 'sine.inOut' }, 2.025)
    .to(bear, {
      clipPath: 'polygon(49% 25%, 49% 25%, 51% 75%, 51% 75%)',
      duration: 0.075, ease: 'power2.in',
    }, 2.175)
  tl.to(bearFrame, {
    xPercent: portrait ? 0 : wide ? -25 : -18, yPercent: portrait ? -43 : 14,
    scale: 1.3, duration: 0.15, ease: 'sine.inOut',
  }, 2.025)

  const logo = part('finale', 'logo')
  const copy = part('finale', 'copy')
  tl.add(logoTimeline(logo).duration(0.55).paused(false), 2.2)
  // Offset by half the difference in heights to center the enlarged logo at any size.
  tl.fromTo(copy, { y: 0, yPercent: 50 }, { y: 0, yPercent: 0, duration: 0.15, ease: 'power2.inOut' }, 2.75)
    .fromTo(logo, { y: 0, yPercent: -50, scale: 1.6 }, {
      y: 0, yPercent: 0, scale: 1, duration: 0.15, ease: 'power2.inOut',
    }, 2.75)
    .to(finale.querySelectorAll('h2 [data-reveal]'), {
      opacity: 1, y: 0, yPercent: 0, duration: 0.1, stagger: 0.03, ease: 'power2.out',
    }, 2.85)
    .to(backToTop, { opacity: 1, y: 0, yPercent: 0, duration: 0.05, ease: 'power2.out' }, 2.95)
}

export function useChapterMotion(main: RefObject<HTMLElement | null>, paused: boolean) {
  useGSAP(() => {
    const root = main.current!
    if (paused) return
    const media = gsap.matchMedia()
    media.add({
      enabled: '(prefers-reduced-motion: no-preference) and (min-height: 360px)',
      portrait: '(max-aspect-ratio: 6/5)',
      tablet: '(min-aspect-ratio: 2/3) and (max-aspect-ratio: 6/5)',
      wide: '(min-aspect-ratio: 2/1)',
      mouse: '(hover: hover) and (pointer: fine)',
    }, ({ conditions }) => {
      if (!conditions?.enabled) return
      root.setAttribute('data-motion', '')
      const releasePaging = bindChapterPaging(root)
      createSequence(root, conditions)
      const unbind = conditions.mouse
        ? bindTilt(root.querySelector<HTMLElement>('#hero [data-picture]')!)
        : undefined
      ScrollTrigger.refresh()
      return () => {
        unbind?.()
        releasePaging()
        root.removeAttribute('data-motion')
      }
    })
    return () => media.revert()
  }, { scope: main, dependencies: [paused], revertOnUpdate: true })
}
