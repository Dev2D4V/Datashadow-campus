# DataShadow Campus

**SNH-WD-03 · DataShadow Web: Zero-Trust Personal Data Architecture**

DataShadow Campus helps students answer two questions before applying for a campus drive: **Do I qualify?** and **Are interview slots available?** Eligibility is calculated in the browser. Checking available seats sends only the selected drive ID to the server.

All companies, placement rules, and interview sessions are fictional.

## How it works

| Student action | Where it runs | What happens |
|---|---|---|
| Enter or edit an academic profile | Browser | Four drives are checked against CGPA, branch, active backlogs, and graduation year. Each card explains which rules passed or failed. |
| Check interview availability | Server | The server calculates remaining seats and finds the earliest session with space. The disclosure receipt shows the exact request body and its size. |
| Check eligibility offline | Browser | After the first online visit, cached public rules let the student continue checking matches. The academic profile stays in tab memory. |

## See the privacy boundary in action

A CSE student graduating in 2027 with an **8.00 CGPA and one active backlog** qualifies for Nimbus Cloudworks. Orbit Systems requires zero active backlogs, so its card identifies the exact reason the student misses the cutoff.

When the student checks Nimbus interview slots, the entire request body is:

```json
{"drive":"nimbus"}
```

Those **18 bytes** are enough for the server to return **23 sample seats**. Changing the backlog count from one to zero then updates Orbit’s eligibility immediately, without another slot request.

## Run locally

Requires **Node.js 18 or newer**. Open PowerShell in the project folder containing `package.json` and run:

```powershell
npm.cmd start
```

Open **http://localhost:3000** in Chrome. The app uses Node.js built-in modules and requires no API keys or dependency installation.

## Tests

```powershell
npm.cmd test
```

The current build passed **33 automated tests** covering eligibility boundaries, seat calculations, API validation, request receipts, and a simulated offline cache lifecycle. The [browser checklist](docs/CHECKLIST.md) covers the separate manual checks, including an actual offline reload.

## Project structure

| Location | Contents |
|---|---|
| `public/` | Interface, drive policies, local matching, disclosure receipt, and offline service worker |
| `server/` | Node.js HTTP server, sample interview inventory, and slot calculations |
| `tests/` | Automated tests for matching, inventory, HTTP requests, and offline caching |
| `docs/` | [Code walkthrough](docs/WALKTHROUGH.md) · [Demo script](docs/DEMO_SCRIPT.md) · [Verification checklist](docs/CHECKLIST.md) |

## Conclusion

A student can learn **why they qualify** and **whether seats are available** while keeping their academic record on their own device. The disclosure receipt makes that design verifiable: open Chrome’s Network panel and compare the outgoing request with what the app displays.
