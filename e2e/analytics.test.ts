// The built app in a browser, against the mock.
import { test as base, expect, type Page } from '@playwright/test'

/** Fails a test when the page logs an error, as one the security policy stops. */
const test = base.extend<{ noErrors: undefined }>({
    noErrors: [
        async ({ page }, use) => {
            const errors: string[] = []
            page.on('pageerror', error => errors.push(error.message))
            page.on('console', message => {
                if (message.type() === 'error') {
                    errors.push(message.text())
                }
            })
            await use(undefined)
            expect(errors).toEqual([])
        },
        { auto: true },
    ],
})

async function signIn(page: Page): Promise<void> {
    await page.goto('/')
    await page.getByRole('button', { name: 'Sign in to TradersPost' }).click()
    await page.getByRole('link', { name: 'Allow' }).click()
    await expect(rows(page).first()).toBeVisible()
}
const rows = (page: Page) => page.locator('tr:has(td[data-label="Net P&L"])')

test('a click on a symbol shows only its trades, until the filter is taken off', async ({
    page,
}) => {
    await signIn(page)
    const symbols = () =>
        rows(page).evaluateAll(all => [
            ...new Set(all.map(row => row.querySelector('th')?.textContent)),
        ])
    expect((await symbols()).length).toBeGreaterThan(1)
    await page
        .getByRole('region', { name: 'Breakdown' })
        .getByRole('button', { name: 'MNQH2027', exact: true })
        .click()
    await expect.poll(symbols).toEqual(['MNQH2027'])

    await page
        .getByRole('button', { name: 'Remove the filter MNQH2027' })
        .click()
    await expect.poll(async () => (await symbols()).length).toBeGreaterThan(1)
})

test('a trade opens with its entry and exit', async ({ page }) => {
    await signIn(page)
    await rows(page).first().click()
    const dialog = page.getByRole('dialog')

    await expect(dialog.getByRole('heading', { name: 'Entry' })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Exit' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
})

test('it asks for nothing that could trade', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Sign in to TradersPost' }).click()
    await page.getByRole('link', { name: 'Allow' }).waitFor()

    expect(new URL(page.url()).searchParams.get('scope')?.split(' ')).toEqual([
        'read:account',
        'read:trading',
        'read:analytics',
        'stream:events',
    ])
})

test('nothing is wider than a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await signIn(page)

    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375)
})

test('signs out', async ({ page }) => {
    await signIn(page)
    await page.getByRole('button', { name: 'Sign out' }).click()

    await expect(
        page.getByRole('button', { name: 'Sign in to TradersPost' }),
    ).toBeVisible()
})
