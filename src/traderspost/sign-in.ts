import { Scope } from '@traderspost/sdk'
import { SignIn } from '@traderspost/sign-in'
import { API } from '../config.ts'

/** This app only looks: it asks for nothing that could send an order. */
const SCOPES = [
    Scope.ReadAccount,
    Scope.ReadTrading,
    Scope.ReadAnalytics,
    Scope.StreamEvents,
]

/** The sign-in of this tab. People see the name when they allow the app. */
export const signIn = new SignIn({
    appName: 'TradersPost Analytics',
    api: API,
    // When it is opened to sign in at once.
    scopes: SCOPES,
})

/** Goes to TradersPost. */
export const goToSignIn = (): Promise<void> => signIn.start(SCOPES)
