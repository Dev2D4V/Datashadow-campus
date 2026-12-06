const { DatabaseSync } = require('node:sqlite');
const { mkdirSync } = require('node:fs');
const path = require('node:path');
const { SESSIONS } = require('./slots');

function openDatabase(filename) {
  if (filename !== ':memory:') mkdirSync(path.dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 4000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','coordinator'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      digest TEXT PRIMARY KEY, account INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY, drive TEXT NOT NULL, start TEXT NOT NULL,
      capacity INTEGER NOT NULL CHECK(capacity >= 0),
      booked INTEGER NOT NULL CHECK(booked BETWEEN 0 AND capacity), version INTEGER NOT NULL DEFAULT 1
    );
    BEGIN IMMEDIATE;
  `);
  try {
    const seed = db.prepare('INSERT OR IGNORE INTO inventory(id,drive,start,capacity,booked) VALUES(?,?,?,?,?)');
    for (const [drive, rows] of Object.entries(SESSIONS))
      for (const row of rows) seed.run(row.id, drive, row.start, row.capacity, row.booked);
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); db.close(); throw err; }
  return db;
}
module.exports = { openDatabase, databasePath: () => process.env.DATABASE_PATH || './data/campus.sqlite' };
