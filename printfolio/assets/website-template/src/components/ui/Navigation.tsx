import { site } from '../../config/assets'
import { chapters, type ChapterId } from '../../config/chapters'
import styles from './Navigation.module.css'

type NavigationProps = { active: ChapterId; paused: boolean; onToggle: () => void }

export function Navigation({ active, paused, onToggle }: NavigationProps) {
  const logo = active === 'hero' || active === 'spider' ? site.logo.mono : site.logo.color
  return (
    <header className={styles.header} data-theme={active}>
      <a className={styles.brand} href="#hero">
        <img src={logo} width="1632" height="964" alt="" />
        {site.brand}
      </a>
      <button type="button" className={styles.trigger} popoverTarget="index" aria-label="Chapter menu">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M1 1h7.5v7.5H1zm10.5 0H19v7.5h-7.5zM1 11.5h7.5V19H1zm10.5 0H19V19h-7.5z" />
        </svg>
      </button>
      <nav id="index" popover="auto" className={styles.menu} aria-label="All chapters">
        {chapters.map(({ id, number, title }) => (
          <a key={id} href={'#' + id} aria-current={id === active ? 'location' : undefined}
            onClick={(event) => event.currentTarget.closest('nav')?.hidePopover()}>
            <span>{number}</span>{title}
          </a>
        ))}
        <button type="button" className={styles.motion} onClick={onToggle}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M7 4v16l13-8z' : 'M6 4h4v16H6zm8 0h4v16h-4z'} />
          </svg>
          {paused ? 'Resume motion' : 'Pause motion'}
        </button>
      </nav>
    </header>
  )
}
