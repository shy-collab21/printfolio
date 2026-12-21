import { expect, test } from '@playwright/test'

test('four full stages, mirrored studios, readable finale and separate credits', async ({ page, hasTouch }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-motion', '')
  await page.evaluate(() => document.fonts.ready)
  const { width, height } = page.viewportSize()!
  const stops = page.locator('main section, footer')
  await expect(stops).toHaveCount(5)
  for (let i = 0; i < 5; i++) {
    const stop = stops.nth(i)
    expect(await stop.evaluate(el => (el as HTMLElement).offsetTop)).toBe(i * height)
    await page.evaluate(y => scrollTo(0, y), i * height)
    if (i === 4) {
      await expect(page.locator('header')).toHaveCount(0)
      await expect(stop).toBeInViewport({ ratio: 0.99 })
      continue
    }
    await expect(stop.locator('[data-stage]')).toBeInViewport({ ratio: 0.99 })
    await expect(stop.locator('h1,h2').first()).toBeInViewport()
    if (i === 1 || i === 2) {
      const studio = stop.locator('[data-studio]')
      await expect(studio).toHaveCSS('opacity', '1')
      await expect(studio.locator('[data-ready=true] canvas')).toBeVisible()
      const box = (await studio.boundingBox())!
      const title = (await stop.locator('h2').boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(title.y + title.height)
      expect(box.y + box.height).toBeLessThanOrEqual(height + 1)
      if (!hasTouch) {
        if (i === 1) expect(box.x).toBeGreaterThan(width / 2)
        else expect(box.x + box.width).toBeLessThan(width / 2)
      }
    }
    if (i === 3) {
      await expect(stop.locator('[data-logo]')).toBeInViewport({ ratio: 0.99 })
      await expect(stop.locator('a')).toHaveCSS('opacity', '1')
    }
  }
})

test('one downward gesture advances one stage and reversing remains free', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-motion', '')
  const height = page.viewportSize()!.height
  for (const index of [1, 2]) {
    await page.mouse.wheel(0, 6000)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(index * height)
  }
  await page.mouse.wheel(0, -6000)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})
