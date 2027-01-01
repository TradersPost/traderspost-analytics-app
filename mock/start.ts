// Runs the app against the mock: `npm run demo`. With `--built` it is the app as `npm run build` makes it, for the browser tests.

import { startMock } from '@traderspost/mock'
import { build, createServer, preview } from 'vite'
import { ACCOUNTS } from './accounts.ts'

const A_MINUTE = 60_000
const BROKER = 'tradovate'

const mock = await startMock({
    port: Number(process.env.MOCK_PORT ?? 8907),
    accounts: ACCOUNTS,
})
process.env.VITE_TRADERSPOST_API = mock.url
if (process.argv.includes('--built')) {
    const outDir = 'dist-mock'
    await build({ build: { outDir }, logLevel: 'warn' })
    await preview({ build: { outDir } })
} else {
    const page = await createServer()
    await page.listen()
    // A trade closes now and then, so that the page is seen to change by itself. Some scenarios have no such account.
    setInterval(() => {
        if (mock.accounts.some(({ slug }) => slug === BROKER)) {
            mock.addResult(BROKER)
        }
    }, A_MINUTE)
}
console.log(`
  The app runs on invented accounts and trades. Nothing in it is real.

  Open http://127.0.0.1:8906
`)
