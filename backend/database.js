const Database = require("better-sqlite3");

// Create / connect to database file
const db = new Database("defects.db");

// Create defects table
db.prepare(`
  CREATE TABLE IF NOT EXISTS defects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    severity TEXT,
    status TEXT
  )
`).run();

// Create users table
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )
`).run();

// Insert default users (only if table is empty)
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get();

if (userCount.count === 0) {
  db.prepare(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)"
  ).run("admin", "admin123", "Admin");

  db.prepare(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)"
  ).run("tester", "tester123", "Tester");

  db.prepare(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)"
  ).run("dev", "dev123", "Developer");
}

module.exports = db;
