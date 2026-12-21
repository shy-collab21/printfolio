import { z } from 'zod'

const text = z.string().trim().min(1)
const local = text.regex(/^\/(?:[\w-]+\/)*[\w.-]+$/, 'Expected a local /path/to/file')
const image = local.regex(/\.(png|jpe?g|webp|svg)$/i)
const glb = local.regex(/\.glb$/i)
const chapter = z.strictObject({ menu: text, lines: z.array(text).min(1).max(2) })
const poster = chapter.extend({ image, alt: text })
const product = poster.extend({
  credit: z.strictObject({
    text, names: z.array(text).min(1).optional(),
    url: z.url({ protocol: /^https?$/ }).optional(),
  }),
  model: z.strictObject({
    label: text, file: glb,
    finish: z.enum(['colored', 'uncolored']).optional(),
    alternative: glb.optional(),
    pitch: z.number().min(-Math.PI/2).max(Math.PI/2),
    yaw: z.number().min(-Math.PI).max(Math.PI),
    scale: z.number().positive().max(1.1),
    light: z.enum(['warm', 'cool']),
    motion: z.enum(['orbit', 'swing']),
  }).refine(m => !m.alternative || m.finish, { path: ['finish'], message: 'Specify the default finish for two files' }),
})

export const schema = z.strictObject({
  version: z.literal(1), brand: text, footer: text,
  palette: z.strictObject({
    highlight: text, top: text, middle: text, base: text, ink: text, paper: text,
  }).refine(colors => Object.values(colors).every(value => /^#[\da-f]{6}$/i.test(value)), 'Expected #RRGGBB').optional(),
  meta: z.strictObject({ title: text, description: text, theme: text.regex(/^#[\da-f]{6}$/i), icon: image }),
  logo: z.strictObject({ mono: image, color: image, reveal: z.enum(['whole', 'layers', 'paths', 'custom']).default('whole') }),
  hero: poster, A: product, B: product, finale: chapter,
})
export type Site = z.infer<typeof schema>

export function parseSite(input: unknown): Site {
  const result = schema.safeParse(input)
  if (!result.success) throw new Error(result.error.issues.map(issue =>
    'site.json ' + issue.path.join('.') + ': ' + issue.message).join('\n'))
  return result.data
}
