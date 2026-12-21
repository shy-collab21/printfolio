// Run with "node .../prepare.mjs model|poster|mark INPUT NEW_DIRECTORY [UP FRONT]".
import { Buffer } from 'node:buffer'
import console from 'node:console'
import process from 'node:process'
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const [kind, input, output, up, front] = process.argv.slice(2)
const extension = extname(input ?? '').toLowerCase()
const types = { model: ['.stl', '.glb'], poster: ['.png', '.jpg', '.jpeg', '.webp'], mark: ['.png', '.svg', '.webp'] }
if (!Object.hasOwn(types, kind) || !types[kind].includes(extension) || !output ||
    (!!up !== !!front) || (kind !== 'model' && up) || process.argv.length > 7) {
  throw new Error('Usage: prepare.mjs model|poster|mark INPUT NEW_DIRECTORY [UP FRONT]')
}
const bytes = await readFile(input)
const sha = data => createHash('sha256').update(data).digest('hex')
// Reuse the installed template toolchain, even when the Skill lives outside its project.
const require = createRequire(pathToFileURL(resolve('package.json')))
const { chromium } = require('@playwright/test')
const three = dirname(dirname(require.resolve('three')))
const modules = ['build/three.module.js', 'build/three.core.js', 'examples/jsm/loaders/GLTFLoader.js',
  'examples/jsm/loaders/STLLoader.js', 'examples/jsm/exporters/GLTFExporter.js',
  'examples/jsm/utils/BufferGeometryUtils.js', 'examples/jsm/utils/SkeletonUtils.js']
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ serviceWorkers: 'block' })
  // No listener or remote uploads. Only serve this one file and the approved local modules.
  await page.route('**/*', route => {
    const url = route.request().url()
    const base = 'https://preview.invalid/'
    if (!url.startsWith(base)) return route.abort()
    const path = url.slice(base.length)
    if (!path) return route.fulfill({ contentType: 'text/html', body:
      '<script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script>' })
    if (path === 'input') return route.fulfill({ body: bytes })
    if (path === 'tools.mjs') return route.fulfill({ path: join(import.meta.dirname, path), contentType: 'text/javascript' })
    if (modules.includes(path)) return route.fulfill({ path: join(three, path), contentType: 'text/javascript' })
    return route.abort()
  })
  await page.goto('https://preview.invalid/')
  const { files, ...report } = await page.evaluate(async options => {
    const tools = await import('/tools.mjs')
    return tools.prepare(options)
  }, { kind, extension, up, front })
  const artifacts = {}
  for (const [name, data] of Object.entries(files)) {
    const body = data === null ? bytes : Buffer.from(data.split(',')[1], 'base64')
    if (!body.length || basename(name) !== name) throw new Error('Invalid output: ' + name)
    artifacts[name] = { bytes: body.length, sha256: sha(body) }
    files[name] = body
  }
  await mkdir(dirname(resolve(output)), { recursive: true })
  await mkdir(output)
  for (const [name, data] of Object.entries(files)) await writeFile(join(output, name), data, { flag: 'wx' })
  const manifest = { source: basename(input), bytes: bytes.length, sha256: sha(bytes), kind,
    approval: 'pending', ...report, artifacts }
  await writeFile(join(output, 'report.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
  console.log(output, report)
} finally {
  await browser.close()
}
