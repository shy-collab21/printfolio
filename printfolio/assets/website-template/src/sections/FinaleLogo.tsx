import { useLayoutEffect, useRef } from 'react'
import { site } from '../config/assets'

declare const __LOGO_SVG__: string

// Only accept self-contained geometric SVGs. Complex artwork stays in an isolated image.
const tags = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'title', 'desc'])
const attrs = new Set([
  'xmlns', 'viewBox', 'width', 'height', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'rx', 'ry',
  'd', 'points', 'transform', 'opacity', 'fill', 'fill-rule', 'fill-opacity', 'stroke', 'stroke-width',
  'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'role', 'aria-label', 'id', 'data-part',
])

function vectorMark(source: string) {
  if (!source || /<!DOCTYPE/i.test(source)) return
  const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
  if (!(svg instanceof SVGSVGElement) || !svg.hasAttribute('viewBox')) return
  for (const node of [svg, ...svg.querySelectorAll('*')]) {
    if (node.namespaceURI !== svg.namespaceURI || !tags.has(node.tagName)) return
    for (const { name, value } of node.attributes) {
      if (!attrs.has(name)) return
      if ((name === 'fill' || name === 'stroke') && !/^(#[\da-f]+|[a-z]+|(?:rgb|hsl)a?\([\d.,% /]+\))$/i.test(value)) return
    }
    node.removeAttribute('id')
  }
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', site.brand)
  return svg
}

const custom = site.logo.reveal === 'custom' && __LOGO_SVG__
const mark = ['layers', 'paths'].includes(site.logo.reveal) && vectorMark(__LOGO_SVG__)

export function FinaleLogo({ className }: { className: string }) {
  const host = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!mark) return
    const node = document.importNode(mark, true)
    host.current!.append(node)
    return () => node.remove()
  }, [])
  if (custom) return <div className={className} data-logo="" dangerouslySetInnerHTML={{ __html: custom }} />
  return (
    <div ref={host} className={className} data-logo="">
      {!mark && <img src={site.logo.color} alt={site.brand} />}
    </div>
  )
}
