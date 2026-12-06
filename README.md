# DataShadow Campus 🛡️ | Private Placement Portal

![Node.js 24](https://img.shields.io/badge/Node.js_24-43853D?style=for-the-badge&logo=nodedotjs&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-20232A?style=for-the-badge&logo=javascript&logoColor=F7DF1E) ![SQLite](https://img.shields.io/badge/SQLite-075985?style=for-the-badge&logo=sqlite&logoColor=white) ![Service Worker](https://img.shields.io/badge/Service_Worker-386641?style=for-the-badge)

**DataShadow Campus** helps students find campus roles and check interview availability while keeping their academic profile on their device. It was built for **SNH-WD-03 · DataShadow Web: Zero-Trust Personal Data Architecture**.

---

## 📌 Project Overview

Which interview can a student attend first? The coordinator knows how many seats are open. The student’s browser knows their CGPA, branch, graduation year, backlogs, and career preferences. DataShadow brings the public timetable to the browser so it can answer that question locally.

In the sample timetable, lowering a CSE student’s CGPA from **8.00 to 7.99** changes the earliest eligible session from **Orbit** to **Nimbus**. The browser explains which rule changed and reuses the timetable it already fetched.

### 🌟 Key Features

- **Role and skill matching.** Explore eight fictional openings across four drives. Filter by role, specialty, and technology to find work such as backend API development with Node.js.
- **Explainable eligibility.** Each drive shows which academic rules the student passes and the exact reason for a mismatch.
- **Private session recommendations.** One request retrieves public availability. The browser ranks matching sessions as the student edits their profile.
- **Disclosure receipts.** Compare the request body and its byte count with the payload in DevTools. A Nimbus slot lookup sends only `{"drive":"nimbus"}`.
- **Offline eligibility.** After the first online visit prepares the public workspace, students can reload offline and continue checking matches.
- **Coordinator inventory.** Authorized coordinators update seat counts in SQLite. A version check catches conflicting edits, and the next lookup reflects the saved count.

---

## 🏗️ System Architecture & Workflow

```mermaid
flowchart TD
    Profile["Student profile and career filters"] --> Matcher["Browser eligibility matcher"]
    Database["SQLite interview inventory"] --> API["Node.js availability API"]
    Coordinator["Coordinator updates seats"] --> Database
    API --> Timetable["Public timetable in the browser"]
    Timetable --> Result["Earliest eligible session"]
    Matcher --> Result
```

| Operation | Runs in | Data exchanged or retained |
| --- | --- | --- |
| Edit profile or career filters | Browser | Inputs stay in tab memory. Each edit recomputes matches locally and triggers zero API calls. |
| Find the earliest eligible session | SQLite, then browser | The server returns the earliest open sample session for each drive with seats. The browser selects the first eligible match using the current filters. |
| Look up one drive | Node.js and SQLite | The browser sends the selected drive ID. The server calculates remaining seats and the earliest available session. |
| Register and sign in | Node.js and SQLite | Registration sends email and password. SQLite stores the email, role, salted password hash, and a digest of each expiring session token. |
| Update inventory | Coordinator workspace and SQLite | An authorized coordinator changes session capacity or booked seats. A version check detects conflicting updates. |

Both student availability requests omit account cookies. The disclosure receipt describes the slot request; ordinary connection metadata such as IP address and request time can still reach the host. The offline cache contains public workspace assets. Reloading resets the in-memory profile, and an offline reload of the signed-in workspace opens the public guest view.

---

## 🚀 Run Locally

Use **Node.js 24 LTS**. The project uses Node’s built-in HTTP server, SQLite driver, and test runner. In Windows PowerShell, open the project folder containing `package.json` and run:

```powershell
Copy-Item .env.example .env
npm start
```

Copy the environment file once during setup. On subsequent runs, use `npm start`. Open [localhost:3000](http://localhost:3000) and choose **Explore the guest workspace** for the quickest demo, or **Create account** to try the signed-in workflow. The first start creates the database and seeds the interview inventory.

---

## 🎯 Find a Role

Students can filter openings by **role**, **specialty**, and **technology or skill**. A single opening must satisfy all selected preferences. Academic eligibility is evaluated independently, so students can see both the work they want and the rules they meet.

For example, **Backend Developer → API development → Node.js** finds the Orbit opening. At **7.99 CGPA**, the role still matches those interests and its drive card explains the failed cutoff. The drive directory also lists responsibilities and skills for each opening.

---

## 🔍 Two-Minute Privacy Demo

Use the original sample inventory and keep the career filters on **Any**.

1. Open the guest workspace with **CSE**, **0 backlogs**, **2027**, and **8.00 CGPA**. In browser DevTools, open **Network → Fetch/XHR** and clear the log.
2. Click **Find earliest eligible session**. One `GET /api/availability` appears. It has no request body or query parameters. Orbit is the earliest match.
3. Change CGPA to **7.99**. Orbit’s cutoff is **8.00**, so the recommendation changes to Nimbus. The network log still contains just the original request. The browser reused the last timetable.
4. Select Nimbus and click **Check slot availability**. This action sends one `POST /api/slots`. Open **Payload**, then **View disclosure receipt** in the app. Both show `{"drive":"nimbus"}`, an 18-byte JSON body containing only the drive ID.
5. Wait for **Ready for offline reload**, select **Offline** in DevTools, and reload. Changing the profile still updates eligibility. Live slot lookup becomes unavailable. Return to **No throttling** when finished.

---

## 🗓️ Coordinator Workflow

1. Create an account. In a second terminal, promote that account using its registered email:
   ```powershell
   npm run staff -- your-email@example.com
   ```
2. Reload the signed-in workspace and open **Inventory**. On the original sample data, change booked seats for Nimbus session `NIM-1` from **12** to **13** and save.
3. Run a fresh Nimbus lookup. That session now has **17** seats remaining, and Nimbus has **22** across its two sessions. The new counts persist after a server restart. Restore the booked count to **12** to repeat the demo.

---

## 🔌 API Reference

| Method and route | Access | Purpose |
| --- | --- | --- |
| `GET /api/availability` | Public | Read the public timetable for local matching. Accepts no query parameters. |
| `POST /api/slots` | Public | Read inventory for one drive. The JSON body accepts exactly one key, `drive`. |
| `POST /api/register`, `POST /api/login` | Public | Create an account or start a session. |
| `POST /api/logout` | Session cookie | Revoke the current session and clear its cookie. |
| `GET /api/inventory`, `POST /api/inventory` | Coordinator | Read inventory or update a session using its current version. |

---

## ⚙️ Configuration & Tests

| Environment variable | Local default | Purpose |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Address the HTTP server listens on |
| `PORT` | `3000` | HTTP port |
| `DATABASE_PATH` | `./data/campus.sqlite` | Persistent SQLite database |
| `COOKIE_SECURE` | `false` | Set to `true` when serving over HTTPS |

Keep the local database and `.env` out of Git. The test suite uses isolated databases. Run it with:

```powershell
npm test
```

The final contest version includes **38 automated tests** covering eligibility boundaries, career filters, API validation, the public timetable, slot calculations, offline caching, account access, conflicting inventory edits, and persistence across restarts.

---

## 📂 Explore the Code

| Start here | What to look for |
| --- | --- |
| [Drive policies](public/policies.js) and [local matcher](public/matcher.js) | Sample openings, academic cutoffs, and preference matching |
| [Workspace logic](public/app.js) and [receipt builder](public/receipt.js) | What triggers a network call and how its payload is displayed |
| [HTTP routes](server/server.js) and [slot calculations](server/slots.js) | Public timetable, per-drive totals, and coordinator updates |
| [SQLite setup](server/db.js) and [authentication](server/auth.js) | Account, session, and inventory tables |
| [Service worker](public/sw.js) | Public assets available after the first online visit |
| [Verification checklist](docs/CHECKLIST.md) | Steps to reproduce the privacy and offline checks in DevTools |
