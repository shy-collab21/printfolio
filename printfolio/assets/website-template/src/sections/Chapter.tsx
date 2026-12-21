import { useLayoutEffect, useRef } from 'react'
import { assets } from '../config/assets'
import { Studio } from '../components/three/Studio'
import type { ChapterId } from '../config/chapters'
import styles from './Chapter.module.css'

import { FinaleLogo } from './FinaleLogo'

function Credit({ id }: { id: 'spider' | 'bear' }) {
  const { text, names, url } = assets[id].credit
  const people = names && (
    <ul className={styles.designers}>
      {names.map((name, i) => <li key={i}>{name}</li>)}
    </ul>
  )
  return url ? (
    <a className={styles.credit} data-reveal="" href={url} target="_blank" rel="noopener noreferrer">
      {text + ' '}<span aria-hidden="true">↗</span>{people}
    </a>
  ) : <div className={styles.credit} data-reveal="">{text}{people}</div>
}

// Measure the actual font after loading. Preserve the original size when every line fits.
function useTitleFit() {
  const ref = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const heading = ref.current!
    const container = heading.closest<HTMLElement>('[data-copy]')!
    function fit() {
      heading.style.removeProperty('font-size')
      const available = Math.min(heading.clientWidth, container.clientWidth, window.innerWidth * 0.92)
      const longest = Math.max(...Array.from(heading.children, line => line.scrollWidth))
      if (longest > available) {
        heading.style.fontSize = parseFloat(getComputedStyle(heading).fontSize) * (available - 1) / longest + 'px'
      }
    }
    fit()
    window.addEventListener('resize', fit)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      window.removeEventListener('resize', fit)
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [])
  return ref
}

// Codrops splits content headings into words, then counts glyphs within each word.
function StyledLine({ line }: { line: string }) {
  return line.split(' ').map((word, index) => (
    <span key={index}>
      {index > 0 && ' '}
      {Array.from(word, (char, i) => <span key={i}>{char}</span>)}
    </span>
  ))
}

export function Chapter({ id }: { id: ChapterId }) {
  const title = useTitleFit()
  const Heading = id === 'hero' ? 'h1' : 'h2'
  const product = id === 'bear' || id === 'spider'
  const heading = (
    <Heading ref={title} id={id + '-title'} className={styles.title} aria-label={assets[id].lines.join(' ')}>
      {assets[id].lines.map((line, i) => (
        <span key={i} aria-hidden="true">
          <span data-reveal="">{id === 'hero' ? line : <StyledLine line={line} />}</span>
        </span>
      ))}
    </Heading>
  )
  return (
    <section id={id} className={styles.chapter} data-theme={id} tabIndex={-1} aria-labelledby={id + '-title'}>
      <div className={styles.track}>
        <div className={styles.stage} data-stage="">
          {id !== 'finale' && (
            <div className={styles.frame} data-frame="">
              <div className={styles.picture} data-picture="">
                <img className={styles.art} src={assets[id].image} alt={assets[id].alt}
                  width="1672" height="941" fetchPriority={id === 'hero' ? 'high' : 'auto'}
                  loading={id === 'hero' ? 'eager' : 'lazy'} />
              </div>
            </div>
          )}
          <div className={styles.copy} data-copy="" data-product={product || undefined}>
            {id === 'finale' && <FinaleLogo className={styles.logo} />}
            {product ? (
              <div>
                {heading}
                <Credit id={id} />
              </div>
            ) : heading}
            {product ? <Studio id={id} /> : (
              <a className={styles.action} href={id === 'hero' ? '#spider' : '#hero'} data-reveal=""
                aria-label={id === 'hero' ? 'Explore collection' : undefined}
                onFocus={event => {
                  if (event.currentTarget.matches(':focus-visible')) {
                    event.currentTarget.closest('section')?.scrollIntoView({ behavior: 'instant' })
                  }
                }}>
                {id === 'finale' && 'Back to top'}
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M10 2v15m-6-6 6 6 6-6" />
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
