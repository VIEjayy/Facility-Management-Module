-- SQLite Schema for FREAS Facility Management Module

PRAGMA foreign_keys = ON;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'faculty', 'staff', 'student', 'guest')),
    subtype TEXT,
    department TEXT,
    id_number TEXT,
    is_verified INTEGER DEFAULT 0 CHECK(is_verified IN (0, 1)),
    created_at TEXT DEFAULT (date('now'))
);

-- Facilities Table
CREATE TABLE IF NOT EXISTS facilities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK(type IN ('hall', 'room', 'field', 'court', 'lab', 'other')),
    capacity INTEGER NOT NULL CHECK(capacity > 0),
    created_at TEXT DEFAULT (date('now'))
);

-- Date Blocks Table
CREATE TABLE IF NOT EXISTS date_blocks (
    id TEXT PRIMARY KEY,
    facility_id TEXT NOT NULL,
    date_start TEXT NOT NULL,
    date_end TEXT NOT NULL,
    reason TEXT NOT NULL,
    blocked_by TEXT NOT NULL,
    created_at TEXT DEFAULT (date('now')),
    FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
);

-- Indexes for performance optimization and constraint safety
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_date_blocks_facility ON date_blocks(facility_id);
CREATE INDEX IF NOT EXISTS idx_date_blocks_range ON date_blocks(date_start, date_end);
