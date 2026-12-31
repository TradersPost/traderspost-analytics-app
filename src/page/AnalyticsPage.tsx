import type { Account, Link } from '@traderspost/accounts'
import type { Results } from '@traderspost/analytics'
import { SettingsButton, TopBar, useStore } from '@traderspost/react'
import {
    BreakdownBars,
    HourBars,
    MetricList,
    PnlCalendar,
    PnlCurve,
    QualityNote,
    ResultDialog,
    ResultFilters,
    ResultsTable,
    ResultTotals,
} from '@traderspost/react/analytics'
import type { AnalyticsTrade } from '@traderspost/sdk'
import { useState } from 'react'
import { theme } from '../theme.ts'
import { signIn } from '../traderspost/sign-in.ts'
import styles from './AnalyticsPage.module.css'

/** Whether new trades come by themselves. */
const STATUS: Record<Link, string> = {
    connecting: 'Connecting',
    live: 'Live',
    lost: 'Reconnecting',
    elsewhere: 'Open in another tab',
    refused: 'Not live',
}

const signOut = () => signIn.end()

/** How the person traded, on one page. All parts draw the same `Results`, so a click in one changes the others. */
export function AnalyticsPage({
    results,
    accounts,
    link,
}: {
    results: Results
    accounts: Account[]
    link: Link
}) {
    useStore(results)
    const [trade, setTrade] = useState<AnalyticsTrade | null>(null)
    if (!results.isAvailable) {
        return (
            <>
                <TopBar status="No Analytics" kind="wait" onSignOut={signOut} />
                <main className={styles.none}>
                    <h1>Analytics is not on for this account</h1>
                    <p>
                        This page shows the results of TradersPost Analytics.
                        Your account does not have it yet.
                    </p>
                </main>
            </>
        )
    }

    return (
        <>
            <TopBar
                status={STATUS[link]}
                kind={link === 'live' ? 'live' : 'wait'}
                end={<SettingsButton theme={theme} />}
                onSignOut={signOut}
            />
            <main className={styles.page}>
                <ResultFilters results={results} accounts={accounts} />
                <div>
                    <ResultTotals results={results} />
                    <QualityNote results={results} accounts={accounts} />
                </div>
                <PnlCurve results={results} />
                <div className={styles.pair}>
                    <PnlCalendar results={results} />
                    <div className={styles.side}>
                        <section>
                            <h2>What made it</h2>
                            <BreakdownBars
                                results={results}
                                accounts={accounts}
                            />
                        </section>
                        <section>
                            <h2>Time of day</h2>
                            <HourBars results={results} />
                        </section>
                    </div>
                </div>
                <section>
                    <h2>All the numbers</h2>
                    <MetricList results={results} />
                </section>
                <section>
                    <h2>Trades</h2>
                    <ResultsTable
                        results={results}
                        accounts={accounts}
                        onOpen={setTrade}
                    />
                </section>
            </main>
            {trade !== null && (
                <ResultDialog
                    trade={trade}
                    account={accounts.find(
                        ({ id }) => id === trade.connectionAccountId,
                    )}
                    onClose={() => setTrade(null)}
                />
            )}
        </>
    )
}
