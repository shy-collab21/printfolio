import { test, expect, type Page } from '@playwright/test'

async function seek(page: Page, position: number) {
  return page.evaluate(async n => {
    scrollTo(0, Math.round(n * innerHeight))
    await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())))
    const stage = document.querySelector('#bear [data-stage]')!
    const style = getComputedStyle(stage)
    return {
      mask: style.maskImage, size: style.maskSize, center: style.maskPosition,
      clip: style.clipPath, open: Number(style.getPropertyValue('--opening')),
      expansion: Number(style.getPropertyValue('--expansion')),
      first: getComputedStyle(document.querySelector('#spider [data-stage]')!).clipPath,
    }
  }, position)
}

test('circular aperture covers every corner before removal and retraces all transitions', async ({ page, hasTouch }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-motion', '')
  const sizes = hasTouch ? [[390, 844], [844, 390]] : [[1440, 900], [2560, 720]]
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => page.locator('#bear').evaluate(el => (el as HTMLElement).offsetTop)).toBe(height * 2)
    await page.waitForTimeout(300)
    const stops = [0.4, 1, 1.07, 1.2, 1.32, 1.39, 1.82, 1.84, 2, 2.16, 2.51, 3]
    const states = new Map<number, Awaited<ReturnType<typeof seek>>>()
    for (const n of stops) {
      const state = await seek(page, n)
      states.set(n, state)
      if (n === 1.32 || n === 1.82) await page.screenshot({ path: info.outputPath(width + '-' + n + '.png') })
    }
    expect(states.get(0.4)!.first).not.toBe(states.get(1)!.first)
    expect(states.get(2.16)!.clip).not.toBe(states.get(2)!.clip)
    expect(states.get(1.07)!.open).toBe(0)
    expect(states.get(1.2)!.open).toBeGreaterThan(0)
    expect(states.get(1.2)!.expansion).toBe(0)
    expect(states.get(1.39)!.expansion).toBeGreaterThan(0)
    const expanded = states.get(1.82)!
    expect(expanded.mask.match(/radial-gradient/g)).toHaveLength(1)
    expect(expanded.mask).toContain('circle closest-side')
    expect(expanded.center).toBe('50% 50%')
    const [x, y] = expanded.size.split(' ').map(parseFloat)
    expect(x).toEqual(y)
    expect(x * 0.996).toBeGreaterThan(Math.hypot(width, height))
    expect(states.get(1.84)!.mask).toBe('none')
    for (const n of stops.reverse()) expect(await seek(page, n)).toEqual(states.get(n))
  }
})
