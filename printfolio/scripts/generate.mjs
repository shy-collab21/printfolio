import { spawnSync } from 'node:child_process'
import console from 'node:console'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  'template-version': { type: 'string' }, 'no-preview': { type: 'boolean' }, port: { type: 'string', default: '4195' },
} })
if (positionals.length !== 2 || !values['template-version'] || !/^\d{1,5}$/.test(values.port) ||
    Number(values.port) < 1 || Number(values.port) > 65535) {
  throw new Error('generate.mjs --template-version VERSION INPUT OUTPUT [--port PORT | --no-preview]')
}
const bundled = resolve(import.meta.dirname, '../assets/website-template')
const template = realpathSync(existsSync(bundled) ? bundled : resolve(import.meta.dirname, '../../framework'))
const input = realpathSync(positionals[0])
const target = resolve(positionals[1])
const parent = realpathSync(dirname(target))
const output = join(parent,basename(target))
const pkg = JSON.parse(readFileSync(join(template, 'package.json')))
if (pkg.version !== values['template-version']) throw new Error('Expected template version ' + pkg.version)
if (existsSync(output)) throw new Error('Output already exists. Choose a new folder: ' + output)
for (const path of [input, template]) {
  if ((parent + sep).startsWith(path + sep)) throw new Error('Output must be outside ' + path)
}
function read(root, path) {
  const file = join(root,path)
  if (realpathSync(file) !== file) throw new Error('Unexpected symlink: ' + path)
  return readFileSync(file)
}
const site = JSON.parse(read(input,'site.json'))
if (site.logo.reveal === 'custom') throw new Error('Use whole, layers or paths for a new brand')
const assets = new Map()
for (const path of new Set([site.meta.icon, site.logo.mono, site.logo.color, site.hero.image,
  ...[site.A,site.B].flatMap(item => [item.image,item.model.file,...(item.model.alternative === undefined ? [] : [item.model.alternative])])])) {
  if (typeof path !== 'string' || !/^\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|svg|glb)$/i.test(path) ||
      /^\/(fonts|licenses|assets)\//i.test(path)) throw new Error('Invalid public asset: ' + path)
  assets.set('public'+path,read(input,'public'+path))
}
const core = ['index.html','eslint.config.js','vite.config.ts','site.schema.ts','playwright.config.ts',
  'tsconfig.json','tsconfig.app.json','tsconfig.node.json','THIRD_PARTY_NOTICES.md']
for (const dir of ['src','tests','public/fonts','public/licenses']) {
  for (const file of readdirSync(join(template,dir), { recursive: true, withFileTypes: true })) {
    if (file.isFile() && !file.name.startsWith('.')) core.push(join(file.parentPath,file.name).slice(template.length+1))
  }
}
// Reserve the destination once. Never delete a partial project or overwrite a user's edits.
mkdirSync(output)
function write(path,data) {
  mkdirSync(dirname(join(output,path)), { recursive: true })
  writeFileSync(join(output,path),data,{ flag: 'wx' })
}
const json = data => JSON.stringify(data,null,2)+'\n'
const sha = data => createHash('sha256').update(data).digest('hex')
const hashes = {}
for (const file of core.sort()) {
  const data = read(template,file)
  hashes[file] = sha(data)
  write(file,data)
}
for (const [file,data] of assets) write(file,data)
write('site.json',json(site))
const lock = JSON.parse(read(template,'package-lock.json'))
pkg.name = lock.name = lock.packages[''].name = 'printfolio-site'
write('package.json',json(pkg))
write('package-lock.json',json(lock))
hashes['package-lock.json'] = sha(json(lock))
write('template.json',json({ version: pkg.version, sha256: hashes }))
write('.gitignore','node_modules/\ndist/\ntest-results/\nplaywright-report/\n.env*\n*.local\n.DS_Store\n')
write('README.md', '# Printfolio\n\n使用 Node.js 22.19 和 npm。运行 `npm ci`，再运行 `npm run dev`。编辑 `site.json` 和 `public/` 中的素材，字段见 `site.schema.ts`。\n\n运行 `npm run build` 和 `npm run preview -- --host 127.0.0.1` 预览生产版。仅托管 `dist/`。请先确认作品署名、素材授权及许可文件。\n')
function npm(...args) {
  const run = spawnSync('npm',args,{ cwd: output, stdio: 'inherit' })
  if (run.error) throw run.error
  if (run.status !== 0) throw new Error('npm '+args.join(' ')+' failed in '+output)
}
npm('ci','--prefer-offline','--no-audit','--no-fund')
for (const task of ['lint','typecheck','build']) npm('run',task)
for (const [file,digest] of Object.entries(hashes)) {
  if (sha(read(output,file)) !== digest) throw new Error('Template mismatch: '+file)
}
console.log('Verified',core.length,'template files and lockfile in',output)
if (!values['no-preview']) npm('run','preview','--','--host','127.0.0.1','--port',values.port,'--strictPort')
