import { expect, test, type Page } from '@playwright/test'

/**
 * Smoke tests for the watermark doodles and their found-counter (app/components/watermarks).
 * Run: npx playwright install chromium   (once)   then   npm run test:e2e
 * Every test starts from a fresh browser context, so nothing is saved from an earlier test.
 */

const count = (page: Page) => page.locator('[data-wm-count] .wm-count-n')
const duck = (page: Page) => page.locator('[data-wm-egg="duck"]')

/** the engine has attached once it has painted the whole-site line */
async function ready(page: Page, url = '/') {
    await page.goto(url)
    await expect(page.locator('[data-wm-site]')).toHaveText(/Whole site/)
}
async function findDuck(page: Page) {
    await duck(page).scrollIntoViewIfNeeded()
    await duck(page).click()
    await expect(count(page)).toHaveText('1')
}

test.describe('counter, undo and redo (Work page)', () => {
    test('starts at 0 and counts a find', async ({ page }) => {
        await ready(page)
        await expect(count(page)).toHaveText('0')
        await findDuck(page)
    })

    test('Ctrl+Z undoes and Ctrl+Shift+Z brings it back', async ({ page }) => {
        await ready(page)
        await findDuck(page)
        await page.keyboard.press('Control+z')
        await expect(count(page)).toHaveText('0')
        await page.keyboard.press('Control+Shift+z')
        await expect(count(page)).toHaveText('1')
    })

    test('the Ctrl+Z keycap asks first, then undoes', async ({ page }) => {
        await ready(page)
        await findDuck(page)
        const key = page.locator('[data-wm="undo"]')
        await key.scrollIntoViewIfNeeded()
        await key.click()
        await expect(key.locator('.wm-cap')).toHaveText('Are you sure?')
        await expect(count(page)).toHaveText('1')
        await key.click()
        await expect(count(page)).toHaveText('0')
    })
})

test.describe('hints', () => {
    test('a row opens its hint level by level', async ({ page }) => {
        await ready(page)
        await page.locator('[data-wm-count-btn]').click()
        const row = page.locator('[data-egg-row="duck"]')
        await expect(row).toHaveAttribute('data-lv', '0')
        await row.locator('[data-egg-btn]').click()
        await expect(row).toHaveAttribute('data-lv', '1')
        await expect(row.locator('.wm-eggwhere')).toBeVisible()
        await row.locator('[data-egg-btn]').click()
        await expect(row).toHaveAttribute('data-lv', '2')
        await expect(row.locator('.wm-eggexact')).toBeVisible()
        await expect(page.locator('[data-wm-hints]')).toHaveText(/Hints used on this page: 2/)
    })

    test('Esc closes the panel and focus returns to the counter', async ({ page }) => {
        await ready(page)
        const btn = page.locator('[data-wm-count-btn]')
        await btn.focus()
        await page.keyboard.press('Enter')
        await expect(page.locator('[data-wm-count]')).toHaveClass(/is-open/)
        await page.keyboard.press('Escape')
        await expect(page.locator('[data-wm-count]')).not.toHaveClass(/is-open/)
        await expect(btn).toBeFocused()
    })

    test('the filter chips hide found or unfound rows', async ({ page }) => {
        await ready(page)
        await findDuck(page)
        await page.locator('[data-wm-count-btn]').click()
        await page.locator('[data-wm-filter="found"]').click()
        await expect(page.locator('[data-egg-row="duck"]')).toBeVisible()
        await expect(page.locator('[data-egg-row="teapot"]')).toBeHidden()
        await page.locator('[data-wm-filter="unfound"]').click()
        await expect(page.locator('[data-egg-row="duck"]')).toBeHidden()
    })
})

test.describe('reset and other tabs', () => {
    test('Reset this page asks first, then clears finds and hints', async ({ page }) => {
        await ready(page)
        await findDuck(page)
        await page.locator('[data-wm-count-btn]').click()
        const reset = page.locator('[data-wm-reset="page"]')
        await reset.click()
        await expect(reset).toContainText('Are you sure?')
        await expect(count(page)).toHaveText('1')
        await reset.click()
        await expect(count(page)).toHaveText('0')
    })

    test('a find in one tab shows up in another, and so does a reset', async ({ context }) => {
        const a = await context.newPage()
        const b = await context.newPage()
        await ready(a)
        await ready(b)
        await findDuck(a)
        await expect(count(b)).toHaveText('1')
        await a.locator('[data-wm-count-btn]').click()
        const reset = a.locator('[data-wm-reset="page"]')
        await reset.click()
        await reset.click()
        await expect(count(b)).toHaveText('0')
    })
})

test.describe('laptop range', () => {
    test('the doodles and the counter appear at 1366px', async ({ page }) => {
        await page.setViewportSize({ width: 1366, height: 768 })
        await ready(page)
        await expect(page.locator('[data-wm-count-btn]')).toBeVisible()
        await expect(duck(page)).toBeVisible()
    })

    test('nothing attaches below 1280px', async ({ page }) => {
        await page.setViewportSize({ width: 1200, height: 800 })
        await page.goto('/')
        await expect(page.locator('[data-wm-count]')).toBeHidden()
    })
})

test.describe('404 page: the UV torch', () => {
    test('the torch follows the pointer and lights Bill', async ({ page }) => {
        await ready(page, '/this-page-does-not-exist')
        const bill = page.locator('[data-wm-egg="bill"]')
        await expect(bill).toBeAttached()
        const box = await bill.boundingBox()
        if (!box) throw new Error('Bill has no box')
        await page.mouse.move(400, 300)
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 })
        await expect(page.locator('.wm-torch')).toHaveClass(/is-on/)
        await expect.poll(async () => bill.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--lit') || '0'))).toBeGreaterThan(0.7)
        await expect(count(page)).not.toHaveText('0')
    })
})