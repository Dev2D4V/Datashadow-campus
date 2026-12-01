# DataShadow Campus · Code Walkthrough

This guide follows two actions through the code: **editing a student profile** and **checking interview slots**. Editing the profile runs eligibility checks in the browser. Checking slots sends a request to the Node.js server. Following those two paths explains how the project keeps academic details on the student’s device.

## 1. Starting the application

**Files:** `package.json`, `server/server.js`

From the folder containing `package.json`, run `npm.cmd start`. The `start` script runs `node server/server.js`, which starts the local server on port `3000`.

When you open `http://localhost:3000`, Chrome requests `/`. The server responds with `public/index.html`. Chrome then loads the stylesheet and scripts referenced by that page. Later, the same server handles requests to `/api/slots`.

## 2. Building the screen

**Files:** `public/index.html`, `public/styles.css`

The HTML defines three sections:

| Section | What the student sees |
|---|---|
| **Academic Profile** | Inputs for CGPA, branch, active backlogs, and graduation year. |
| **Drive Matches** | Company rules, eligibility results, the selected drive, and the slot lookup button. |
| **Disclosure Receipt** | The outgoing slot request and the server’s response, displayed separately. |

The drive list starts as an empty element with the ID `drive-list`. JavaScript fills it from the company policies. This allows all four cards to use the same layout.

The stylesheet arranges the sections in columns on wider screens and stacks them on smaller screens. Pass and fail results include text as well as color. Each academic input is linked to its validation message through `aria-describedby`.

## 3. Reading a company’s rules

**File:** `public/policies.js`

`DRIVES` is a list of four fictional placement drives. Each entry defines a minimum CGPA, maximum active backlogs, eligible branches, and graduation years.

| Rule | Orbit Systems | Nimbus Cloudworks |
|---|---|---|
| Minimum CGPA | 8.00 | 7.00 |
| Maximum active backlogs | 0 | 1 |
| Eligible branches | CSE, IT, ECE | CSE, IT, ECE, EEE |
| Graduation years | 2027 | 2026, 2027 |

These rules are public and can be downloaded before a student enters any details. If Orbit changes its backlog limit, this is the file to edit. The matching algorithm can keep using the same comparison.

## 4. Checking a profile locally

**File:** `public/matcher.js`

`validateProfile(raw)` reads the input values and returns an error for each invalid field. For example, `-1` is an invalid backlog count. A backlog count of `1` is valid input, even when it makes a student ineligible for a particular drive.

For a valid profile, `evaluateDrive(profile, drive)` checks all four rules. CGPA values are compared in hundredths, so the boundary between `7.99` and `8.00` becomes the integer comparison between `799` and `800`.

Consider a CSE student graduating in 2027 with an **8.00 CGPA and one active backlog**. The backlog check is `profile.backlogs <= drive.maxBacklogs`.

| Drive | Comparison | Result |
|---|---|---|
| Orbit | `1 <= 0` | Fails the backlog rule. The other three rules pass. |
| Nimbus | `1 <= 1` | Passes the backlog rule and qualifies for the drive. |

The function returns the outcome of every rule. That is how the page can explain exactly why a drive appears eligible or ineligible.

## 5. Connecting a profile edit to the screen

**File:** `public/app.js`

When the student edits a field, an input event calls `render()`. It reads the current values, validates the profile, evaluates each drive, and updates the cards.

To follow this in the running app, change active backlogs from **1** to **0**. Orbit becomes eligible immediately. The slot API counter stays at its previous value because `render()` performs the calculation locally.

Clicking **Check slot availability** follows a different path. It calls `lookup()`, which checks the connection state, the local-only setting, and whether a request is already in progress. If the lookup can proceed, it uses the selected drive ID to prepare the request.

## 6. Building the disclosure receipt

**File:** `public/receipt.js`

`buildLookupRequest(driveId)` constructs the request body with `JSON.stringify({ drive: driveId })`. Selecting Nimbus produces this exact text:

    {"drive":"nimbus"}

`TextEncoder` measures the body as **18 UTF-8 bytes**. `app.js` displays that string in the receipt and passes it to `fetch()` for `POST /api/slots`. The student can compare it with **Chrome DevTools → Network → slots → Payload**.

The receipt describes the request body. The host can still receive ordinary connection metadata, including the IP address and request time. A failed lookup is shown separately from a successful server response.

## 7. Calculating interview availability

**Files:** `server/server.js`, `server/slots.js`

`server.js` handles the HTTP request. The endpoint accepts a JSON body of up to 1,024 bytes. `validateSlotRequest()` checks that the body contains exactly one field, `drive`, with a known drive ID. An additional field such as `cgpa` causes the server to reject the request.

`computeSlots()` calculates remaining seats for each sample session, sums them, and finds the earliest session with space. Nimbus shows why sorting by time matters:

| Nimbus session | Start date | Capacity | Booked | Remaining |
|---|---|---:|---:|---:|
| `NIM-2` | 18 December 2026 | 30 | 25 | 5 |
| `NIM-1` | 16 December 2026 | 30 | 12 | 18 |

The result is **23 available seats**. Although `NIM-2` appears first in the inventory, `NIM-1` starts earlier and is returned as the earliest available session. For a fully booked drive such as Quanta, the result contains zero remaining seats and no earliest available session.

## 8. Working offline

**File:** `public/sw.js`

The service worker caches the public page, styles, scripts, and company rules. Once **Ready for offline reload** appears, those files are available for an offline visit. The cache contains the application files; academic inputs are held in the current tab’s memory.

To see the distinction, enter a profile, switch Chrome DevTools to **Offline**, and reload normally. The app can reopen and evaluate a freshly entered profile. Slot lookup is disabled because the current inventory comes from the server.

**Local-only mode** gives the student a separate control. They can remain online, switch on local-only mode, and continue editing their profile with slot requests disabled.

## 9. Understanding the tests

Run `npm.cmd test` from the project root.

| Test file | What it checks |
|---|---|
| `tests/matcher.test.js` | Input validation, the 7.99/8.00 CGPA boundary, individual rule failures, and multiple failures in the same profile. |
| `tests/slots.test.js` | Seat totals, earliest available sessions, fully booked drives, request validation, and receipt contents. |
| `tests/api.test.js` | Starts a local HTTP server and checks actual responses to valid and invalid requests. Also checks selected frontend privacy assumptions in the source. |
| `tests/offline.test.js` | Simulates service worker installation, activation, and cache access. Checks that public files are available offline and unrelated caches survive cleanup. |

For a live demonstration, open the [browser verification checklist](CHECKLIST.md). The most revealing check is to leave the Network panel open for both actions: **editing a backlog count changes the eligibility result; requesting slots produces a visible request containing only the drive ID.**
