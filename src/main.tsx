// Asks to sign in, or shows the results.

import { type Link, openAccounts } from '@traderspost/accounts'
import { Results } from '@traderspost/analytics'
import { startApp } from '@traderspost/react'
import { AnalyticsPage } from './page/AnalyticsPage.tsx'
// The theme is there before anything is drawn.
import './theme.ts'
import { traderspost } from './traderspost/client.ts'
import { signIn } from './traderspost/sign-in.ts'
import { SignIn } from './welcome/SignIn.tsx'

await startApp({
    signIn,
    welcome: reason => <SignIn reason={reason} />,
    open: async ({ show }) => {
        const { stream, accounts } = await openAccounts(
            traderspost,
            signIn.scopes,
        )
        const results = new Results(traderspost, { range: 'last_90_days' })
        // TradersPost tells when a trade closed. Nothing is asked for again and again.
        const draw = (link: Link) =>
            show(
                <AnalyticsPage
                    results={results}
                    accounts={accounts}
                    link={link}
                />,
            )
        stream.analytics(() => results.refresh(), draw)
    },
})
