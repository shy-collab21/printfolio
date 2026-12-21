import { site } from './config/assets'
import { useRef, useState } from 'react'
import { Navigation } from './components/ui/Navigation'
import { chapters } from './config/chapters'
import { useActiveChapter } from './hooks/useActiveChapter'
import { useChapterMotion } from './hooks/useChapterMotion'
import { Chapter } from './sections/Chapter'

export default function App() {
  const active = useActiveChapter()
  const main = useRef<HTMLElement>(null)
  const [paused, setPaused] = useState(false)
  useChapterMotion(main, paused)
  return (
    <>
      {active && <Navigation active={active} paused={paused} onToggle={() => setPaused(value => !value)} />}
      <main ref={main}>
        {chapters.map(({ id }) => <Chapter key={id} id={id} />)}
      </main>
      <footer className="credits"><span>{site.footer}</span></footer>
    </>
  )
}
