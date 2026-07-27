import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('healthtracker.db');

export function initDatabase() {
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS weight_entries (
      id TEXT PRIMARY KEY,
      weight_kg REAL NOT NULL,
      height_cm REAL,
      notes TEXT,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blood_tests (
      id TEXT PRIMARY KEY,
      recorded_at TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS blood_markers (
      id TEXT PRIMARY KEY,
      blood_test_id TEXT NOT NULL REFERENCES blood_tests(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      value REAL NOT NULL,
      unit TEXT NOT NULL,
      reference_min REAL,
      reference_max REAL
    );
  `);
}

export default db;
