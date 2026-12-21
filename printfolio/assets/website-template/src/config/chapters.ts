import { assets } from './assets'

const order = ['hero', 'spider', 'bear', 'finale'] as const
export type ChapterId = typeof order[number]
export const chapters = order.map((id, i) => ({ id, number: '0' + (i + 1), title: assets[id].menu }))
