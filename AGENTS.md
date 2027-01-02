# Rules for working on this app

For AI coding tools and for people. It shows what somebody made and lost, so a wrong number matters. Read "Never break these" first.

## What it is

A page with how a person traded over all broker accounts: the result, a curve, a calendar, what made it, and every trade. TypeScript, React and Vite, with
no server of its own. It is made with the [TradersPost App Kit](https://github.com/TradersPost/traderspost-app-kit):

| Package                  | What it does here                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `@traderspost/analytics` | `Results`: reads the numbers for the chosen filters, and their wording               |
| `@traderspost/accounts`  | The accounts, and the stream that tells of new results                               |
| `@traderspost/react`     | The components: sign-in page, top bar and, from `/analytics`, each part of this page |
| `@traderspost/ui`        | The general components, those of shadcn/ui, and the colors                           |
| `@traderspost/sign-in`   | The sign-in to TradersPost, its tokens and their renewal                             |
| `@traderspost/mock`      | The pretend API of `npm run demo` and the tests                                      |
| `@traderspost/vite`      | The security policy, the license texts and the port of the build                     |

A change of one of these is made in that repository, not in `node_modules`. How something looks is here.

## Commands

| Command            | What it does                                                                          |
| ------------------ | ------------------------------------------------------------------------------------- |
| `npm run demo`     | Runs it with invented accounts, at http://127.0.0.1:8906. **Use this while you work** |
| `npm run dev`      | Runs it against TradersPost, with the accounts of whoever signs in                    |
| `npm run check`    | Lint, types, unit tests and build. Has to pass before a change is done                |
| `npm run test:e2e` | The built app in a browser, against the mock                                          |
| `npm run format`   | Formats the code                                                                      |

The demo has a scenario for what can go wrong, such as `broker-down`, `market-closed` and `new-person`. Start in one with
`MOCK_SCENARIO=crash npm run demo`, or go to another while it runs:

```bash
curl http://127.0.0.1:8907/mock/scenarios
curl -X PUT http://127.0.0.1:8907/mock/scenario -d '{"name":"crash"}'
```

## Never break these

1. **It only reads.** It asks for no permission to trade.
2. **The numbers are those of TradersPost.** Do not work out a total, a rate or a drawdown from the trades on the page: it has only some of them.
3. **What is not known is a dash, never zero.** A trade that is still open has no result yet.
4. **All parts follow the same filters.** They draw one `Results`. Do not give a part numbers of its own.
5. **A refresh token is used once.** `@traderspost/sign-in` takes care of it. Do not read or store the tokens yourself.
6. **No secret in the code or in `.env`.** `VITE_` variables end up in the page. The app needs no client secret.
7. **No script from another site,** and no wider `Content-Security-Policy` than needed: any script in the page can read the tokens.
8. **No polling.** The numbers are read again when the stream says that there is something new.

## Where things are

| Where              | What is in it                                            |
| ------------------ | -------------------------------------------------------- |
| `src/page/`        | The page: which parts are on it, and where               |
| `src/traderspost/` | The sign-in and the client of the API                    |
| `src/welcome/`     | The words of the sign-in page                            |
| `src/theme.ts`     | Dark or light, made before anything is drawn             |
| `src/main.tsx`     | Shows the sign-in or the page                            |
| `mock/`            | Runs the app on invented accounts. Not part of the build |
| `test/`, `e2e/`    | Unit tests (Vitest) and browser tests (Playwright)       |

## How the code is written

- A `.ts` file knows nothing of React. What changes over time is a `Store` (of `@traderspost/accounts`), and a `.tsx` file draws it with `useStore`.
- The styles of a component are in the `.module.css` beside it. `src/styles.css` has the colors.
- Types are strict. No `any`, no `!`: check, or throw with a message that says what is wrong.
- Do not write rules for one broker: the app has to work with each one TradersPost supports, and with the next.
- A broker is shown with `BrokerLogo` and its name beside it. Its logo comes from TradersPost and is a trademark of its owner: do not change its colors
  or shape, and never say that a broker is a partner.
- Profit is green and loss is red, always with its sign too. The deeper the color of a day, the larger the amount.
- What waits for the API is as large before the answer as after it, with `Pending`, so that nothing on the screen moves.
- What the app remembers goes through `readStored`, `writeStored` and `onStored` of `@traderspost/accounts`, never straight to `localStorage`: then one
  `setStorage` keeps all of it on a server. Look at what comes back before you use it, as it can be of an older version.
- A button, a field, a card or a tab is a component of `@traderspost/react` or, when that has none, of `@traderspost/ui`, which is shadcn/ui. A plain element has no look.
- Colors are the variables of `@traderspost/ui` (`--foreground`, `--card`, `--border` and so on), so that the light theme works too.
- A change of behavior comes with a test.

## Where to look things up

- The API: https://docs.traderspost.io
- The App Kit: the `README.md` and `src/` of each package in `node_modules/@traderspost/`
- The SDK: `node_modules/@traderspost/sdk/README.md` and its types
