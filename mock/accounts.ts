// Who the app is tried with: somebody with accounts at several brokers. All of it is invented.
import type { MockAccount } from '@traderspost/mock'

export const ACCOUNTS: MockAccount[] = [
    { broker: 'tradovate', mode: 'live', name: 'Index futures' },
    { broker: 'tradovate', mode: 'live', name: 'Opening range' },
    { broker: 'alpaca', mode: 'live', name: 'Swing trades' },
    { broker: 'coinbase', mode: 'live', name: 'Coins' },
]
