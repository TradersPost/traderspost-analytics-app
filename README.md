# TradersPost Analytics

**How you really trade, on one page.** What you made and when, which symbols and hours made it, and every trade behind it, over all your accounts at any broker
[TradersPost](https://traderspost.io) supports. Built with React and the
[TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit).

**An official TradersPost app, made to be changed by you and your AI coding agent:** take it as the start of [your own app](#build-your-own-app-from-it).

![The results of 90 days: the net result, a curve, a calendar with each day, and the symbols and hours that made it. All data is invented](docs/screenshot.png)

> **Not trading advice.** It can only look: it asks for no permission to place, change or cancel an order.

## Build your own app from it

**This repository is a starting point for you and an AI coding agent,** such as [Claude Code](https://claude.com/claude-code), [Codex](https://openai.com/codex) or [Cursor](https://cursor.com). You say what
your app should do, and the agent changes the code. The parts that are hard to get right are here already: the sign-in, the results of every broker, and filters that all parts of the page follow.

1. **Get the code** and run it with invented accounts, as [below](#try-it-in-a-minute).
2. **Open the folder in your agent** and tell it what you want to make:

    ```text
    Read README.md and AGENTS.md first. I want to turn this app into my own:
    a trading journal, where I write a note and a tag on each trade and see the results of each tag.

    Ask me what you need to know, and show me a short plan before you change anything.
    Try it out with the invented accounts of `npm run demo`.
    When it works, run `npm run check` and `npm run test:e2e`, and show me how it looks.
    ```

3. **Look at it, and ask for the next change.** There are more ideas under [Make it yours](#make-it-yours).

[AGENTS.md](AGENTS.md) is written for the agent: where things are, how to test a change, and what must never break. Most agents read it by themselves.

## Try it in a minute

You need [Node](https://nodejs.org) 24 or newer, and no account:

```bash
git clone https://github.com/TradersPost/traderspost-analytics-app.git
cd traderspost-analytics-app
npm ci
npm run demo
```

Open http://127.0.0.1:8906 and choose "Sign in to TradersPost", then "Allow". The accounts and trades are invented and gone when you stop it.

Then try this:

1. Choose a symbol in the bars: the whole page is then only about its trades. Take the filter off again above.
2. Choose a day in the calendar, and go back a month.
3. Compare your accounts or asset classes in place of the symbols.
4. Open a trade for its entry, its exit and what it cost.
5. Leave it open for a minute: a trade closes, and the numbers follow by themselves.

It works on a phone too:

<img src="docs/phone.png" width="250" alt="The same page on a phone, with the parts below each other">

## Use it with your TradersPost account

```bash
npm run dev
```

Open http://127.0.0.1:8906 and sign in on TradersPost. There is no key to create and nothing to configure: the app registers itself and never sees
your password. Your account needs TradersPost Analytics. The app asks for these permissions, and none of them can trade:

| Permission       | For                                 |
| ---------------- | ----------------------------------- |
| `read:account`   | The brokers TradersPost supports    |
| `read:trading`   | The list of your broker accounts    |
| `read:analytics` | Your results and trades             |
| `stream:events`  | To hear when there is something new |

**The public API is not open to everyone yet.** Until it is, use `npm run demo`. The [documentation](https://docs.traderspost.io) has the news.

## The heart of it

`Results` of [`@traderspost/analytics`](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/analytics) reads the numbers for the chosen
filters, and every part of the page draws the same one:

```ts
import { openAccounts } from '@traderspost/accounts'
import { Results } from '@traderspost/analytics'

const { stream, accounts } = await openAccounts(client, scopes)
const results = new Results(client, { range: 'last_90_days' })

// TradersPost tells when a trade closed.
stream.analytics(() => results.refresh())
```

```tsx
<ResultFilters results={results} accounts={accounts} />
<PnlCurve results={results} />
<PnlCalendar results={results} />
```

## Good to know

- **TradersPost works out the numbers,** not the page: the same ones as on the Analytics page of TradersPost.
- **Real money and paper can be together.** The page says so when they are. Choose an account to see it by itself.
- **Hours are those of New York,** and a trade counts in the hour it was entered.
- **The App Kit is not on npm yet.** Its packages are installed from its GitHub release, which `.npmrc` allows.
- **There is no server.** The tokens are in the `sessionStorage` of the open tab and gone when it closes. [SECURITY.md](SECURITY.md) has more.

## Keep it on your server

The app remembers the theme in the browser. To have that on every device of a person, keep it on your server. It is one call,
as the first thing in `open` of [`main.tsx`](src/main.tsx), when the person is signed in and before the page is drawn:

```ts
import { openServerStorage, setStorage } from '@traderspost/accounts'

setStorage(
    await openServerStorage({
        // Everything of this person: { 'traderspost-theme': 'light', ... }
        load: () => fetch('/api/kept').then(answer => answer.json()),
        save: async (key, value) => {
            const answer = await fetch(`/api/kept/${encodeURIComponent(key)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(value),
                keepalive: true,
            })
            if (!answer.ok) {
                throw new Error(`Not saved: ${answer.status}`)
            }
        },
    }),
)
```

Nothing else in the app changes: the parts of the App Kit keep theirs there, and what you add with `readStored` and `writeStored` goes there too. Your server needs a sign-in of its own and one
table with the person, the key and the value. More is in the
[App Kit](https://github.com/TradersPost/traderspost-app-kit/tree/main/packages/accounts#keep-it-on-your-server). The tokens of TradersPost stay in the tab.

## Make it yours

Some ideas to ask your agent for:

- "Let me write a note and a tag on each trade."
- "Show my best and worst weekday."
- "Compare this month with the one before."
- "Make a picture of my week that I can share, without amounts."

To put it online, run `npm run build` and serve `dist/` over `https` at the root of a domain. Give it your own logo and name: the TradersPost logo
and those of the brokers are trademarks of their owners, and only show what TradersPost connects to.

| Command            | What it does                                                                       |
| ------------------ | ---------------------------------------------------------------------------------- |
| `npm run demo`     | Runs the app with invented accounts                                                |
| `npm run dev`      | Runs it with your TradersPost account                                              |
| `npm run check`    | Lint, types, unit tests and build                                                  |
| `npm run test:e2e` | The browser tests. The first time, run `npx playwright install chromium` before it |

For what you hold right now, see the [Portfolio app](https://github.com/TradersPost/traderspost-portfolio-app).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md) for security problems.

## License

[Apache 2.0](LICENSE). The font is [Inter](https://rsms.me/inter/): see [NOTICE](NOTICE).
