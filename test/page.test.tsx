// @vitest-environment jsdom
// The page on the mock.
import { cleanup, render, screen } from '@testing-library/react'
import type { Account } from '@traderspost/accounts'
import { Results } from '@traderspost/analytics'
import { type Mock, startMock } from '@traderspost/mock'
import { createClient, type TradersPostClient } from '@traderspost/sdk'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { ACCOUNTS } from '../mock/accounts.ts'
import { AnalyticsPage } from '../src/page/AnalyticsPage.tsx'

const NO_ACCOUNTS: Account[] = []

let mock: Mock
let client: TradersPostClient

beforeAll(async () => {
    vi.stubGlobal('matchMedia', () => ({
        matches: false,
        addEventListener: () => {},
    }))
    mock = await startMock({ accounts: ACCOUNTS })
    client = createClient({ baseUrl: mock.url, token: mock.token })
})
afterAll(() => mock.close())
afterEach(cleanup)

test('says when new trades do not come by themselves', () => {
    const results = new Results(client)
    const page = (link: 'live' | 'lost') => (
        <AnalyticsPage results={results} accounts={NO_ACCOUNTS} link={link} />
    )
    const { rerender } = render(page('live'))
    expect(screen.getByText('Live')).toBeTruthy()
    rerender(page('lost'))

    expect(screen.queryByText('Live')).toBeNull()
    expect(screen.getByText('Reconnecting')).toBeTruthy()
})

test('an account without Analytics is told so, instead of a page of dashes', () => {
    const results = new Results(client)
    results.isAvailable = false
    render(
        <AnalyticsPage results={results} accounts={NO_ACCOUNTS} link="live" />,
    )

    expect(
        screen.getByRole('heading', {
            name: 'Analytics is not on for this account',
        }),
    ).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Trades' })).toBeNull()
})
