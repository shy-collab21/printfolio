import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'

import { site } from './config/assets'

declare const __LOGO_SVG__: string
const root = document.documentElement
if (site.palette) {
  for (const [key, color] of Object.entries(site.palette)) root.style.setProperty('--brand-' + key, color)
}
if (site.logo.reveal === 'custom' && __LOGO_SVG__) root.dataset.legacy = ''

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
