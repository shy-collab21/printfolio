import { gsap } from 'gsap'
import { site } from '../config/assets'

// Custom code comes only from the audited local fixture, never a path supplied by site.json.
const custom = Object.values(import.meta.glob<(svg: SVGSVGElement, engine: typeof gsap) => gsap.core.Timeline>(
  '../../references/brand/WEBEAR_color_reveal.js', { eager: true, import: 'createWebearColorReveal' }
))[0]

export function logoTimeline(host: HTMLElement) {
  const svg = host.querySelector('svg')
  const mode = site.logo.reveal
  if (mode === 'custom' && svg && custom) {
    gsap.set(svg.querySelectorAll('[data-part]'), { smoothOrigin: false })
    host.dataset.revealMode = 'custom'
    return custom(svg, gsap)
  }

  const tl = gsap.timeline({ paused: true })
  if (mode === 'layers' && svg) {
    const parts = [...svg.children].filter(node => !['title', 'desc'].includes(node.localName))
    if (parts.length >= 2 && parts.every(node => node.localName === 'g' && node.childElementCount)) {
      host.dataset.revealMode = 'layers'
      return tl.from(parts, { opacity: 0, y: 14, ease: 'power2.out', duration: 0.6, stagger: { amount: 0.4 } })
    }
  }
  if (mode === 'paths' && svg) {
    const paths = [...svg.querySelectorAll('path')]
    const lengths = paths.map(path => path.getTotalLength())
    if (paths.length && !svg.querySelector('rect,circle,ellipse,line,polyline,polygon') &&
        paths.every((path, i) => lengths[i] > 0 && getComputedStyle(path).stroke !== 'none')) {
      host.dataset.revealMode = 'paths'
      paths.forEach((path, i) => {
        const length = lengths[i]
        tl.fromTo(path, { strokeDasharray: length, strokeDashoffset: length, fillOpacity: 0, opacity: 0 },
          { strokeDashoffset: 0, fillOpacity: getComputedStyle(path).fillOpacity, opacity: getComputedStyle(path).opacity,
            duration: 0.75, ease: 'power2.out' }, 0.25 * i / paths.length)
      })
      return tl
    }
  }
  host.dataset.revealMode = 'whole'
  // Animate the artwork only. The parent owns the subsequent scale and translation.
  return tl.from(host.firstElementChild!, { opacity: 0, scale: 0.76, transformOrigin: '50% 50%', ease: 'power3.out' })
}
