# Beginner walkthrough (read in this order)

## 1. HTML screen: `public/index.html`
Three `<section>`s: **Academic Profile** (4 inputs), **Drive Matches** (empty `#drive-list` that JS fills, plus the local-only checkbox and lookup button), **Disclosure Receipt** (two boxes: "sent" and "returned"). Every input has a `<label for=...>`; errors sit in `<span class="err">` linked by `aria-describedby`. There is no `<form>`, so nothing can submit or put values into the URL. `autocomplete="off"` stops browser autofill saving values. Scripts load in order: policies, matcher, receipt, app.

## 2. Drive policies: `public/policies.js`
A plain array of four fictional drives. Each has `minCgpa`, `maxBacklogs`, `branches`, `gradYears`. Orbit: 8.00, 0, CSE/IT/ECE, 2027. These are public rules, so caching them is safe. The file ends with a small "UMD" wrapper so the same file works in the browser (`window.DataShadowPolicies`) and in Node tests (`require`).

## 3. Local matching: `public/matcher.js`
- `validateProfile(raw)` checks text from the form with regexes (CGPA up to 2 decimals and <= 10, whole-number backlogs, 4-digit year in range). It returns errors per field.
- CGPA is converted to hundredths (`7.99` -> `799`) so comparison is exact integers, avoiding float bugs.
- `evaluateDrive(profile, drive)` checks **all four** rules (no early stop) and returns pass/fail with a sentence for each. That is what powers the explanation list.

## 4. Frontend interactions: `public/app.js` and `public/receipt.js`
- Cards are built once; `render()` updates badges and rule lists on every input event. `render()` never calls fetch.
- `lookup()` is the only function that calls `fetch`, and only runs from the button click. It re-checks `online` and `localOnly` first.
- `buildLookupRequest()` (receipt.js) makes the body string once. The receipt shows that string, counts UTF-8 bytes with `TextEncoder`, and the same string goes to `fetch`. So the receipt cannot disagree with what was sent.
- "Network" vs "Your setting": `navigator.onLine` plus `online/offline` events give the first; the checkbox gives the second. Reasons are tagged differently. If the server call fails, a message appears but matching keeps working.

## 5. Backend API: `server/slots.js` and `server/server.js`
- `slots.js`: sample sessions with capacity and booked. `remaining = capacity - booked` (never below 0); total = sum; earliest = the soonest session with seats, found by sorting on start time. `validateSlotRequest` allows exactly one key, `drive`, with a known ID (`Object.hasOwn` blocks names like `__proto__`).
- `server.js`: Node's built-in `http`. `/api/slots` needs POST + JSON, caps the body at 1 KB, returns 400/405/413/415 for bad requests. Static files come from `public/` with a check that blocks `../` escapes. A Content-Security-Policy header limits the page to its own origin. The server never logs request bodies.

## 6. Offline: `public/sw.js`
On install it caches the app shell. On fetch, the worker serves listed public files from its own cache, including the home page during offline reloads. API requests bypass the worker. On activation, it removes only older DataShadow shell caches. Only public files are cached.

## 7. Tests: `tests/`
Run with the Node built-in test runner.
- `matcher.test.js`: 7.99 vs 8.00, each single-rule failure, all-fail, validation edges.
- `slots.test.js`: seat totals (Orbit = 12), earliest skipping a full session, fully booked drive, extra/unknown fields rejected, receipt body/bytes.
- `api.test.js`: starts the real server on a random port and checks status codes, traversal blocking, and static privacy checks (no browser storage APIs; exactly one `fetch`).

## Likely viva questions
- *How do you prove the profile isn't sent?* Network tab + receipt body + test that only one fetch exists and it sends `{drive}`.
- *Why can any drive be looked up?* So the server can't infer eligibility from which drive you asked about.
- *Is Cache Storage "persistent storage"?* Yes, but it holds only public files, never the profile.
