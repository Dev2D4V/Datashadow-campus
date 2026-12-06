const { openDatabase, databasePath } = require('./db');
const email = process.argv[2]?.trim().toLowerCase();
if (!email) { console.error('Usage: npm run staff -- email@example.com'); process.exit(1); }
const db = openDatabase(databasePath());
const result = db.prepare("UPDATE accounts SET role='coordinator' WHERE email=?").run(email);
db.close();
console.log(result.changes ? 'Coordinator access enabled. Reload the workspace.' : 'Create this account in the portal first.');
if (!result.changes) process.exitCode = 1;
