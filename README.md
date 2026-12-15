# Columbia Compass · Fountain Finder

Find a working water fountain in Lerner Hall and Butler Library.

COMS W4170 Fall 2026, Team 13: Almog Ankori, Shayna Silberzweig, Armaan Thakker, Gianna Zou.

## Open it

- StackBlitz project: https://stackblitz.com/github/AnkoriAl/fountain-finder
- Working preview: https://fountain-finder-4170.web.app
- Team mockups (Figma): https://www.figma.com/design/keOHgNBpis34E9hH6Kum6r

Both app links open without signing in. There is no sign-in in the app.

In StackBlitz, wait for `npm install` to finish. Then the preview opens by itself. If it does not, run `npm run dev` in the terminal.

## Run it on your own computer

You need Node.js and npm.

```
npm install
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`).

To make a production build in `dist/`:

```
npm run build
```

## What is built

Three screens. Each reads or saves data in Firestore.

| Screen | Address | Reads | Saves |
|---|---|---|---|
| Find a fountain | `/` | fountains and reports | nothing |
| Fountain details (check-in and route steps) | `/fountains/:id` | fountains and reports | one report per tap on "Working" or "Not working" |
| Report an issue | `/fountains/:id/report` | the fountain | one report per submit |

The app reads both collections once when it opens (and again on "Try again" or a reload). Moving between screens does not read again. A saved report shows on every screen straight away.

Filters (building, floor, "Show working only") are kept in the address, so a reload keeps them, and "Back to results" brings them back.

These stay in the Figma mockups only and are not built: the Home page, building selection and starting point, the floor maps, a separate directions screen, "I'm at the fountain" and the arrival screen, and the location photo. The route steps (text only) open inside Fountain details when "Get directions" is pressed.

## Tools used

- React (JavaScript) with Vite, for the app and the dev server.
- React Router, for the three screens and the filters in the address.
- Firebase Firestore, for fountains and reports. It is the only Firebase service the app uses. Free Spark plan, no billing. Firebase project: `fountain-finder-4170`.
- Firebase Hosting, for the preview link.
- Plain CSS. No UI library.
- Figma, for the team mockups.

## Sample data

Everything shown is sample data written by the team. This covers the fountains, landmarks, routes and starting reports. Locations and routes are not yet verified in the buildings. The route steps are labelled as such on screen.

Reports made in the app are real writes to a shared database. Please keep them sensible.

## How status works

- The newest report for a fountain decides its status.
- If that report is older than 48 hours, the fountain shows "No recent report". The old report is still shown, with its date. A fountain nobody has reported on also shows "No recent report".
- "Low flow" counts as Working and says "low flow".
- "Other" never changes status. It is listed in recent reports only.
- Every report shows its source and age. The text typed into "Details" is saved but never shown, because anyone can write it.

The rule is in `src/data/status.js` (`STALE_HOURS = 48`).

## Refresh the sample data

The starting reports age, so after two days they all show "No recent report". Before a demo, tap "Working" or "Not working" on a few fountains.

To start over, a project owner deletes the `fountains` and `reports` collections in the Firebase console. Then load the app once. It seeds itself again.

## Firestore rules

The rules are in `firestore.rules`.

- Anyone can read fountains and reports. A list request cannot ask for more than 200 reports.
- Fountains can be created once (seeding) and never changed or deleted.
- A report can be added only if it has the right fields and values, a known fountain, and the server's own time. Reports are never changed or deleted.
- Everything closes on 2027-01-31, after the semester.

## See the loading and error states

Add a `?simulate=` value to the address. It is read once when the page loads and stays on while you move between screens. A banner says "Test mode". Reload without the parameter to turn it off. The flag itself never writes anything; only with `slow` does a check-in or report still save for real, after the wait.

| Address | Effect |
|---|---|
| `/?simulate=load-error` | Loading fails after 0.7 seconds. "Try again" fails again. |
| `/?simulate=empty` | Loading returns no fountains. Nothing is read or written. |
| `/?simulate=slow` | Loading and saving each wait 2.5 seconds, then run for real. |
| `/fountains/lerner-a?simulate=save-error` | Saving fails after 0.7 seconds, before anything is sent. |

Without a flag: `/?building=lerner&floor=1&working=1` shows the "Show working only" empty state while Fountain B is reported not working, and `/?building=butler&floor=1` shows the empty-floor state. Turning on "Offline" in browser DevTools gives a real load error and a real save failure, each after up to 10 seconds.

## Accessibility notes

- Everything works with the keyboard. A "Skip to main content" link comes first in the tab order.
- After each page change, focus moves to the page heading. After a check-in, focus moves to the thank-you or error message; after a form error, to the field that needs fixing; after a received report, to "Report received".
- Live regions announce changes: the number of results after a filter, a saved check-in, a received report.
- Status is shown in words ("Working", "Not working", "No recent report"). Colour and shape (dot, ring, dash) are extra.
- Load errors and save errors are announced as alerts, and the save errors take focus.
- Tap targets are at least 44px tall, and the layout works from 320px wide and at 200% zoom with no sideways scrolling.

## Acknowledgments

- Starter code and patterns from COMS W4170: the IA3 app (Parts 9 to 11) and the Firebase lab.
- React, Vite, React Router and Firebase, each under its own open-source licence (see `package.json`).
- Inter is named in the font stack. It is not bundled, so the browser falls back to a system font if it is not installed.
- No other third-party code.

## AI process note

**What was ours.** The idea, the user research and every design in this app come from our team's semester work: the Checkpoint 3 prototype and its findings, the Checkpoint 4 Figma screens each of us designed (Browse fountains, Fountain details, Get directions, Report an issue), our development plan and risk list, and our mentor's feedback on both checkpoints. Where our own designs disagreed (the Butler floor, the fountain names, the report categories), the app follows one of our versions, and we chose which.

**What AI did.** We used Claude Code (Anthropic) to write the code. One agent turned our materials into a build plan: the three screens to build, the Firestore data model and rules, each screen's states and wording, and a test list. Other agents wrote the React code screen by screen and a first draft of this README. A second pass with Google Antigravity (Gemini) restyled the screens to our Columbia Compass look and added loading skeletons. We also gave it the course's IA3 React code and Firebase lab as starting patterns.

**What we changed and rejected.** We limited the build to the three screens that read or save real data and kept the rest in Figma. We tried a switch to compare the old grayscale style against the new one, chose the new one, and removed the switch. We restricted the Firebase key to Firestore only after GitHub flagged it.

**What we tested and verified.** Every screen was tested in a browser, including save failures and a slow network. Three separate test passes followed. The main flows passed. 32 requests tried to get past the database rules, and every one that should have been refused was refused. The accessibility check found three real problems: the skip link did not move focus, focus was lost while a check-in saved, and "Saving…" was never announced. All three were fixed and rechecked. We also checked the layout at 320px, 390px and 1280px wide, with reduced motion, and in StackBlitz while signed out.
