import console from 'node:console'
import process from 'node:process'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const [action, folder] = process.argv.slice(2)
const template = resolve(import.meta.dirname, '../assets/website-template')
const version = JSON.parse(readFileSync(resolve(template, 'package.json'))).version
if (action === 'init' && folder) {
  mkdirSync(folder)
  for (const name of ['package.json','package-lock.json']) {
    writeFileSync(resolve(folder,name), readFileSync(resolve(template,name)), { flag: 'wx' })
  }
  const progress = { templateVersion: version, step: 'intake', next: 'Review sources and models',
    sources: [], questions: [], decisions: {}, previews: [] }
  writeFileSync(resolve(folder,'progress.json'), JSON.stringify(progress,null,2)+'\n', { flag: 'wx' })
  const result = spawnSync('npm',['ci','--prefer-offline','--no-audit','--no-fund'],{ cwd: folder, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Retry npm ci in the workspace after fixing the installation error')
} else if (action === 'status' && !folder) {
  const progress = JSON.parse(readFileSync('progress.json'))
  if (progress.templateVersion !== version) throw new Error('Use template '+progress.templateVersion)
  const review = []
  for (const [name,entry] of Object.entries(progress.decisions)) {
    if (!entry.file && !entry.sha256) continue
    try {
      const digest = createHash('sha256').update(readFileSync(entry.file)).digest('hex')
      if (digest !== entry.sha256) review.push(name)
    } catch {
      review.push(name)
    }
  }
  console.log(JSON.stringify({ progress, review }, null, 2))
  if (review.length) process.exitCode = 2
} else throw new Error('Use workspace.mjs init NEW_DIRECTORY or workspace.mjs status from an existing workspace')
