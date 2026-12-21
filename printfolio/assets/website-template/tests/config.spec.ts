import { test, expect } from '@playwright/test'
import { parseSite } from '../site.schema.ts'
import input from '../site.json' with { type: 'json' }

test('content schema identifies missing fields and unsafe inputs', () => {
  const site = parseSite(input)
  expect(() => parseSite({ ...site, version: 2 })).toThrow('version')
  expect(() => parseSite({ ...site, A: { ...site.A, lines: [] } })).toThrow('A.lines')
  expect(() => parseSite({ ...site, B: { ...site.B, model: {} } })).toThrow('B.model.file')
  expect(() => parseSite({ ...site, logo: { ...site.logo, mono: '/../outside.svg' } })).toThrow('logo.mono')
  const credit = { text: 'Team', url: 'javascript:void(0)' }
  expect(() => parseSite({ ...site, A: { ...site.A, credit } })).toThrow('A.credit.url')
})

test('single-file models need no material switch or external credit', () => {
  const { A, B } = parseSite(input)
  const model = { ...B.model, finish: undefined, alternative: undefined }
  const result = parseSite({ ...input, A: { ...B, model, credit: { text: 'Team' } }, B: A })
  expect(result.A.model.file).toBe(B.model.file)
  expect(result.A.credit.url).toBeUndefined()
  expect(() => parseSite({ ...input, B: { ...B, model: { ...model, scale: -1 } } })).toThrow('B.model.scale')
})
