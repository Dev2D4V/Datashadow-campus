# DataShadow Campus (SNH-WD-03: Zero-Trust Personal Data Architecture)

Check fictional campus placement eligibility and interview-slot availability while your CGPA, branch,
backlogs and graduation year stay **in your browser tab's memory**. No API keys, no npm packages.

> **All drives, companies, and slot numbers are fictional sample data.**

## Folder tree
```
datashadow-campus/
├── package.json
├── README.md
├── server/
│   ├── server.js        Node HTTP server: static files + POST /api/slots
│   └── slots.js         SAMPLE slot inventory, request validation, seat maths
├── public/
│   ├── index.html       The screen (3 sections)
│   ├── styles.css
│   ├── policies.js      4 fictional drives (public rules)
│   ├── matcher.js       Validation + local eligibility rules
│   ├── receipt.js       Builds the ONE request body used for display and fetch
│   ├── app.js           Events, rendering, the only fetch call
│   └── sw.js            Service worker (offline app shell)
├── tests/               node:test automated tests
└── docs/
    ├── CHECKLIST.md     Chrome DevTools manual verification
    ├── DEMO_SCRIPT.md   90-second demo
    └── WALKTHROUGH.md   File-by-file explanation for your viva
```

## Run on Windows (PowerShell, VS Code terminal)
Install Node.js LTS (v18 or newer) from nodejs.org, then:
```powershell
node -v
cd path\to\datashadow-campus
npm start
```
Open **http://localhost:3000** in Chrome. Stop with `Ctrl + C`.
Another port: `$env:PORT=4000; npm start`

## Run the tests
```powershell
npm test
```
(Same as `node --test`.) Expect `# pass 33` and `# fail 0`.

Notes: the service worker only works on `localhost` or HTTPS, so always use `http://localhost:3000`, not a file:// path.
After editing front-end files, bump `CACHE` in `public/sw.js` (e.g. `v3`) or use DevTools > Application > Service Workers > Unregister, otherwise Chrome may show cached old files.

## Verification of the corrected package
33 Node tests passed on Linux using Node 24.22.3. These include local matching, request payload construction, a real loopback HTTP API, and a simulated offline service-worker lifecycle. The tests check that unrelated caches survive cleanup and that only listed public assets are served offline.

The corrected build still needs an end-to-end offline reload in a real browser, a Windows run, and a keyboard/screen-reader check. Use docs/CHECKLIST.md for these steps. The browser preview could not reach the review server. Wait for “Ready for offline reload” before disconnecting.

## Development disclosure
OpenAI ChatGPT/Codex assisted with review, corrections, and tests. Describe any other tools used during the original build and your own contributions when submitting.

## Honest limits (good to say in a viva)
- The host still sees ordinary metadata (IP, user-agent, timing) on any request.
- A malicious browser extension or compromised device can read the form. "Zero-trust" here means the *server* is given no academic data.
- The service worker uses Cache Storage for **public** files only; the profile is never cached.
- Slot sessions use fixed sample dates in Dec 2026; they do not expire.
