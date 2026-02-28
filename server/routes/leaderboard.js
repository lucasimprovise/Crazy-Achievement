/**
 * Leaderboard API
 * - POST /api/leaderboard/sync          → sync player stats after game load
 * - GET  /api/leaderboard               → classement global (sort param)
 * - GET  /api/leaderboard/monthly       → top du mois
 * - GET  /api/leaderboard/game/:appid   → top par jeu
 * - GET  /api/leaderboard/me            → position du joueur connecté
 */
import express from "express";
import db from "../database.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ── POST /api/leaderboard/sync ────────────────────────────────────────────────
// Appelé après le chargement des jeux côté client pour mettre à jour les stats
router.post("/sync", requireAuth, (req, res) => {
  const { steamId, personaname, avatar, profileurl } = req.user;
  const {
    completedGames = [],   // [{ appid, name, total }]
    allGames       = [],   // [{ appid, achieved, total }]
    rareAchievements = 0,  // count of achievements with rarity <= 5%
  } = req.body;

  const completedCount    = completedGames.length;
  const totalAchievements = allGames.reduce((s, g) => s + (g.achieved || 0), 0);
  const gamesWithAchievs  = allGames.filter(g => g.total > 0).length;
  const completionRate    = gamesWithAchievs > 0
    ? Math.round((completedCount / gamesWithAchievs) * 100 * 10) / 10
    : 0;

  // Upsert player stats
  db.prepare(`
    INSERT INTO players (steam_id, personaname, avatar, profileurl, completed_games, total_achievements, rare_achievements, completion_rate, games_with_achievs, last_synced)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(steam_id) DO UPDATE SET
      personaname       = excluded.personaname,
      avatar            = excluded.avatar,
      profileurl        = excluded.profileurl,
      completed_games   = excluded.completed_games,
      total_achievements= excluded.total_achievements,
      rare_achievements = excluded.rare_achievements,
      completion_rate   = excluded.completion_rate,
      games_with_achievs= excluded.games_with_achievs,
      last_synced       = datetime('now')
  `).run(steamId, personaname, avatar || "", profileurl || "",
         completedCount, totalAchievements, rareAchievements, completionRate, gamesWithAchievs);

  // Track completed games for monthly + per-game leaderboard
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  for (const g of completedGames) {
    // Monthly completions
    db.prepare(`
      INSERT OR IGNORE INTO monthly_completions (steam_id, appid, game_name, completed_at)
      VALUES (?, ?, ?, datetime('now'))
    `).run(steamId, String(g.appid), g.name);

    // Game completions leaderboard
    db.prepare(`
      INSERT INTO game_completions (steam_id, appid, game_name, player_name, player_avatar, total_achievs, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(steam_id, appid) DO NOTHING
    `).run(steamId, String(g.appid), g.name, personaname, avatar || "", g.total || 0);
  }

  res.json({ success: true, stats: { completedCount, totalAchievements, completionRate, rareAchievements } });
});

// ── GET /api/leaderboard ──────────────────────────────────────────────────────
// ?sort=completed_games|total_achievements|rare_achievements|completion_rate
// ?limit=50&offset=0
router.get("/", requireAuth, (req, res) => {
  const ALLOWED_SORTS = ["completed_games", "total_achievements", "rare_achievements", "completion_rate"];
  const sort   = ALLOWED_SORTS.includes(req.query.sort) ? req.query.sort : "completed_games";
  const limit  = Math.min(parseInt(req.query.limit)  || 50, 100);
  const offset = parseInt(req.query.offset) || 0;

  const players = db.prepare(`
    SELECT *, ROW_NUMBER() OVER (ORDER BY ${sort} DESC, last_synced ASC) as rank
    FROM players
    WHERE ${sort} > 0
    ORDER BY ${sort} DESC, last_synced ASC
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  const total = db.prepare(`SELECT COUNT(*) as count FROM players WHERE ${sort} > 0`).get();

  res.json({ players, total: total.count, sort, limit, offset });
});

// ── GET /api/leaderboard/monthly ─────────────────────────────────────────────
router.get("/monthly", requireAuth, (req, res) => {
  const now        = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);

  const results = db.prepare(`
    SELECT
      mc.steam_id,
      p.personaname,
      p.avatar,
      p.profileurl,
      COUNT(mc.appid) as completions_this_month,
      GROUP_CONCAT(mc.game_name, '||') as game_names
    FROM monthly_completions mc
    JOIN players p ON p.steam_id = mc.steam_id
    WHERE mc.completed_at >= ?
    GROUP BY mc.steam_id
    ORDER BY completions_this_month DESC
    LIMIT 20
  `).all(monthStart);

  // Format game names
  const formatted = results.map((r, i) => ({
    ...r,
    rank: i + 1,
    game_names: r.game_names ? r.game_names.split("||").slice(0, 5) : [],
  }));

  const monthName = now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  res.json({ players: formatted, month: monthName });
});

// ── GET /api/leaderboard/game/:appid ─────────────────────────────────────────
router.get("/game/:appid", requireAuth, (req, res) => {
  const { appid } = req.params;

  const results = db.prepare(`
    SELECT
      gc.*,
      ROW_NUMBER() OVER (ORDER BY gc.completed_at ASC) as rank
    FROM game_completions gc
    WHERE gc.appid = ?
    ORDER BY gc.completed_at ASC
    LIMIT 50
  `).all(appid);

  const gameName = results[0]?.game_name || "";
  res.json({ players: results, gameName, appid });
});

// ── GET /api/leaderboard/me ───────────────────────────────────────────────────
router.get("/me", requireAuth, (req, res) => {
  const { steamId } = req.user;
  const player = db.prepare("SELECT * FROM players WHERE steam_id = ?").get(steamId);
  if (!player) return res.json({ player: null, ranks: null });

  const ranks = {};
  for (const col of ["completed_games", "total_achievements", "rare_achievements", "completion_rate"]) {
    const r = db.prepare(`
      SELECT COUNT(*) + 1 as rank FROM players WHERE ${col} > (SELECT ${col} FROM players WHERE steam_id = ?)
    `).get(steamId);
    ranks[col] = r.rank;
  }

  res.json({ player, ranks });
});

export default router;
