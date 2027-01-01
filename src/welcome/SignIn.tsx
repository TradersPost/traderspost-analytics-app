import { type NotSignedIn, SignInPage } from '@traderspost/react'
import { goToSignIn } from '../traderspost/sign-in.ts'

export const SignIn = ({ reason }: { reason: NotSignedIn | null }) => (
    <SignInPage
        title={<>See how you&nbsp;really&nbsp;trade.</>}
        lead="What you made, day by day and trade by trade, over all your broker accounts."
        help="This app can only look. It cannot place, change or cancel an order, and never sees your password."
        footer="An official TradersPost app, built with the App Kit."
        reason={reason}
        onSignIn={goToSignIn}
    />
)
