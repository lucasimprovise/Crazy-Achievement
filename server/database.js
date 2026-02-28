/**
 * SQLite database setup via better-sqlite3
 * Fichier unique : server/data/crazy.db
 */
import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR  = join(__dirname, "data");
mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(join(DATA_DIR, "crazy.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ── Schema ────────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS guides (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    appid       TEXT    NOT NULL,
    achievement TEXT    NOT NULL,   -- nom interne du succès (api_name)
    steam_id    TEXT    NOT NULL,   -- auteur
    author_name TEXT    NOT NULL,
    link        TEXT,               -- URL guide externe
    note        TEXT,               -- conseil texte libre
    difficulty  TEXT    CHECK(difficulty IN ('Très facile','Facile','Moyen','Difficile','Très difficile')),
    tags        TEXT    DEFAULT '[]', -- JSON array: ["missable","online","glitched",...]
    votes       INTEGER DEFAULT 0,
    created_at  TEXT    DEFAULT (datetime('now')),
    updated_at  TEXT    DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_guides_appid ON guides(appid);
  CREATE INDEX IF NOT EXISTS idx_guides_achievement ON guides(appid, achievement);

  CREATE TABLE IF NOT EXISTS guide_votes (
    guide_id  INTEGER NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    steam_id  TEXT    NOT NULL,
    value     INTEGER NOT NULL CHECK(value IN (-1, 1)),
    PRIMARY KEY (guide_id, steam_id)
  );
`);

export default db;
