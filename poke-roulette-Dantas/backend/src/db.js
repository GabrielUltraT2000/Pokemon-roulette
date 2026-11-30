
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(
    path.join(dataDir, "pokemon-roulette.sqlite")
);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS regions (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS pokemon (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        region_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        secondary_type TEXT,
        description TEXT,
        image TEXT,
        source TEXT,
        FOREIGN KEY (region_id) REFERENCES regions(id)
    );

    CREATE TABLE IF NOT EXISTS evolutions (
        id INTEGER PRIMARY KEY,
        pokemon_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        level INTEGER NOT NULL,
        image TEXT,
        FOREIGN KEY (pokemon_id) REFERENCES pokemon(id)
    );

    CREATE TABLE IF NOT EXISTS curiosities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pokemon_id INTEGER NOT NULL,
        description TEXT NOT NULL,
        FOREIGN KEY (pokemon_id) REFERENCES pokemon(id)
    );

    CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pokemon_id INTEGER NOT NULL,
        pokemon_name TEXT NOT NULL,
        sprite TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS collection (
        pokemon_id INTEGER PRIMARY KEY,
        pokemon_name TEXT NOT NULL,
        sprite TEXT,
        added_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`);

module.exports = db;
