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

db.exec(`
  -- ── Guides communautaires ───────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS guides (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    appid       TEXT NOT NULL,
    achievement TEXT NOT NULL,
    steam_id    TEXT NOT NULL,
    author_name TEXT NOT NULL,
    link        TEXT,
    note        TEXT,
    difficulty  TEXT CHECK(difficulty IN ('Très facile','Facile','Moyen','Difficile','Très difficile')),
    tags        TEXT DEFAULT '[]',
    votes       INTEGER DEFAULT 0,
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_guides_appid ON guides(appid);
  CREATE INDEX IF NOT EXISTS idx_guides_achievement ON guides(appid, achievement);

  CREATE TABLE IF NOT EXISTS guide_votes (
    guide_id INTEGER NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    steam_id TEXT NOT NULL,
    value    INTEGER NOT NULL CHECK(value IN (-1, 1)),
    PRIMARY KEY (guide_id, steam_id)
  );

  -- ── Players & leaderboard ────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS players (
    steam_id           TEXT PRIMARY KEY,
    personaname        TEXT NOT NULL,
    avatar             TEXT DEFAULT '',
    profileurl         TEXT DEFAULT '',
    completed_games    INTEGER DEFAULT 0,
    total_achievements INTEGER DEFAULT 0,
    rare_achievements  INTEGER DEFAULT 0,
    completion_rate    REAL DEFAULT 0,
    games_with_achievs INTEGER DEFAULT 0,
    discord_webhook    TEXT DEFAULT '',
    last_synced        TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_players_completed ON players(completed_games DESC);
  CREATE INDEX IF NOT EXISTS idx_players_total     ON players(total_achievements DESC);
  CREATE INDEX IF NOT EXISTS idx_players_rate      ON players(completion_rate DESC);

  -- ── Progression history ──────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS progression_history (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    steam_id         TEXT NOT NULL,
    completed_games  INTEGER DEFAULT 0,
    total_achievements INTEGER DEFAULT 0,
    completion_rate  REAL DEFAULT 0,
    recorded_at      TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_history_player ON progression_history(steam_id, recorded_at);

  -- ── Monthly completions ──────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS monthly_completions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    steam_id     TEXT NOT NULL,
    appid        TEXT NOT NULL,
    game_name    TEXT NOT NULL,
    completed_at TEXT DEFAULT (datetime('now')),
    UNIQUE(steam_id, appid)
  );
  CREATE INDEX IF NOT EXISTS idx_monthly_month ON monthly_completions(completed_at);

  -- ── Game leaderboard ─────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS game_completions (
    steam_id      TEXT NOT NULL,
    appid         TEXT NOT NULL,
    game_name     TEXT NOT NULL,
    player_name   TEXT NOT NULL,
    player_avatar TEXT DEFAULT '',
    total_achievs INTEGER DEFAULT 0,
    completed_at  TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (steam_id, appid)
  );
  CREATE INDEX IF NOT EXISTS idx_game_completions_appid ON game_completions(appid);

  -- ── Badges earned ────────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS player_badges (
    steam_id   TEXT NOT NULL,
    badge_id   TEXT NOT NULL,
    earned_at  TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (steam_id, badge_id)
  );
`);

export default db;
