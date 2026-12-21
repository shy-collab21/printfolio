import type { Site } from '../../site.schema'

declare const __SITE__: Site
export const site = __SITE__
// Keep the original public anchors independent from the configured product identities.
export const assets = { hero: site.hero, spider: site.A, bear: site.B, finale: site.finale }
export type Figure = 'bear' | 'spider'

export function selectedModel(id: Figure) {
  const { file, finish, alternative } = assets[id].model
  const preview = new URLSearchParams(location.search).get('finish')
  if (alternative && preview !== finish && (preview === 'colored' || preview === 'uncolored')) {
    return { file: alternative, finish: preview }
  }
  return { file, finish }
}
