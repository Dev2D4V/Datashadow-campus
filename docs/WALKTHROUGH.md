# Code walkthrough
Start with public/index.html and login.js. Registration and login call the server and set an HTTP-only session cookie. The server validates a session before rendering /workspace. /practice renders a public workspace for judges.

server/db.js creates three SQLite tables. server/auth.js verifies scrypt password hashes and issues expiring, revocable sessions. The local server/promote.js command grants coordinator access to an existing account. The coordinator route reads and updates interview inventory. Session revisions guard concurrent updates.

In public/app.js, editing a profile calls the matcher locally. Drive policies are public and cacheable. public/desk.js handles the directory and workspace navigation. Only an explicit lookup calls /api/slots with a drive ID. The server reads current inventory and computes totals and the earliest open session. The receipt uses the same body the browser sends.

The service worker caches public workspace resources. An offline navigation to /workspace falls back to /practice. Account and coordinator responses and API data are excluded from the offline shell.
