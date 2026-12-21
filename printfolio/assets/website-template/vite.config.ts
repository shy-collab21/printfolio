import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import input from './site.json' with { type: 'json' }
import { parseSite } from './site.schema.ts'

const site = parseSite(input)
const { meta, logo, hero, A, B } = site
const files = {
  'meta.icon': meta.icon, 'logo.mono': logo.mono, 'logo.color': logo.color, 'hero.image': hero.image,
  'A.image': A.image, 'A.model.file': A.model.file, 'A.model.alternative': A.model.alternative,
  'B.image': B.image, 'B.model.file': B.model.file, 'B.model.alternative': B.model.alternative,
}
for (const [key, path] of Object.entries(files)) {
  if (path && !statSync(resolve(import.meta.dirname, 'public', path.slice(1)), { throwIfNoEntry: false })?.isFile()) {
    throw new Error('site.json ' + key + ': missing public' + path)
  }
}

// Only vector modes need markup. Whole-image marks use the ordinary asset URL.
const vector = logo.reveal !== 'whole' && /\.svg$/i.test(logo.color)
  ? readFileSync(resolve(import.meta.dirname, 'public', logo.color.slice(1)), 'utf8')
  : ''

// Only this reviewed asset can enter the custom inline renderer.
const trusted = logo.reveal === 'custom' && createHash('sha256').update(vector).digest('hex') ===
  '8ae58fc15d02b13e61a78122a74185e9ba67e87ca0a7887082b42753aaf92fe8'

export default defineConfig({
  define: { __SITE__: JSON.stringify(site), __LOGO_SVG__: JSON.stringify(logo.reveal === 'custom' && !trusted ? '' : vector) },
  plugins: [react(), {
    name: 'site-metadata',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace(/__META_(title|description|theme|icon)__/g, (_, key: keyof typeof meta) =>
        meta[key].replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')),
    },
  }],
  build: { license: { fileName: 'licenses/dependencies.md' } },
})
