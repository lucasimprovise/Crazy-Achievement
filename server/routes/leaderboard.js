import express from "express";
import fetch from "node-fetch";
import db from "../database.js";
import { requireAuth } from "../middleware/auth.js";
import { computeBadges, BADGES } from "../badges.js";

const router = express.Router();

// ── helpers ───────────────────────────────────────────────────────────────────
const syncBadges = (steamId, stats) => {
  const earned = computeBadges(stats);
  for (const id of earned) {
    db.prepare(`INSERT OR IGNORE INTO player_badges (steam_id, badge_id) VALUES (?, ?)`).run(steamId, id);
  }
  return earned;
};

const sendDiscordNotification = async (webhook, message) => {
  if (!webhook) return;
  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: message }),
    });
  } catch (e) { console.error("[Discord]", e.message); }
};

// ── POST /api/leaderboard/sync ────────────────────────────────────────────────
router.post("/sync", requireAuth, (req, res) => {
  const { steamId, personaname, avatar, profileurl } = req.user;
  const { completedGames = [], allGames = [] } = req.body;

  const completedCount     = completedGames.length;
  const totalAchievements  = allGames.reduce((s, g) => s + (g.achieved || 0), 0);
  const gamesWithAchievs   = allGames.filter(g => g.total > 0).length;
  const completionRate     = gamesWithAchievs > 0
    ? Math.round((completedCount / gamesWithAchievs) * 100 * 10) / 10 : 0;

  // Get previous stats for notifications
  const prev = db.prepare("SELECT * FROM players WHERE steam_id = ?").get(steamId);

  // Upsert player
  db.prepare(`
    INSERT INTO players (steam_id, personaname, avatar, profileurl, completed_games, total_achievements, completion_rate, games_with_achievs, last_synced)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(steam_id) DO UPDATE SET
      personaname=excluded.personaname, avatar=excluded.avatar, profileurl=excluded.profileurl,
      completed_games=excluded.completed_games, total_achievements=excluded.total_achievements,
      completion_rate=excluded.completion_rate, games_with_achievs=excluded.games_with_achievs,
      last_synced=datetime('now')
  `).run(steamId, personaname, avatar||"", profileurl||"", completedCount, totalAchievements, completionRate, gamesWithAchievs);

  // Record progression history (max 1 per day)
  const today = new Date().toISOString().slice(0, 10);
  const lastHistory = db.prepare(
    "SELECT recorded_at FROM progression_history WHERE steam_id=? ORDER BY recorded_at DESC LIMIT 1"
  ).get(steamId);
  if (!lastHistory || !lastHistory.recorded_at.startsWith(today)) {
    db.prepare(`
      INSERT INTO progression_history (steam_id, completed_games, total_achievements, completion_rate)
      VALUES (?, ?, ?, ?)
    `).run(steamId, completedCount, totalAchievements, completionRate);
  }

  // Track completed games
  const now = new Date().toISOString().slice(0, 10);
  const newlyCompleted = [];
  for (const g of completedGames) {
    const existing = db.prepare("SELECT 1 FROM monthly_completions WHERE steam_id=? AND appid=?").get(steamId, String(g.appid));
    if (!existing) {
      db.prepare(`INSERT OR IGNORE INTO monthly_completions (steam_id, appid, game_name) VALUES (?, ?, ?)`).run(steamId, String(g.appid), g.name);
      newlyCompleted.push(g.name);
    }
    db.prepare(`
      INSERT INTO game_completions (steam_id, appid, game_name, player_name, player_avatar, total_achievs)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(steam_id, appid) DO NOTHING
    `).run(steamId, String(g.appid), g.name, personaname, avatar||"", g.total||0);
  }

  // Compute guide stats for badges
  const guideStats = db.prepare("SELECT COUNT(*) as cnt FROM guides WHERE steam_id=?").get(steamId);
  const voteStats  = db.prepare(`
    SELECT COALESCE(SUM(gv.value),0) as total FROM guide_votes gv
    JOIN guides g ON g.id=gv.guide_id WHERE g.steam_id=? AND gv.value=1
  `).get(steamId);

  const allStats = {
    completed_games: completedCount, total_achievements: totalAchievements,
    completion_rate: completionRate,
    guides_submitted: guideStats?.cnt || 0,
    guide_votes_received: voteStats?.total || 0,
  };

  // Sync badges
  const prevBadges = db.prepare("SELECT badge_id FROM player_badges WHERE steam_id=?").all(steamId).map(r => r.badge_id);
  const earnedBadges = syncBadges(steamId, allStats);
  const newBadges = earnedBadges.filter(id => !prevBadges.includes(id));

  // Discord notifications
  const player = db.prepare("SELECT discord_webhook FROM players WHERE steam_id=?").get(steamId);
  const webhook = player?.discord_webhook;
  if (webhook) {
    for (const gameName of newlyCompleted) {
      sendDiscordNotification(webhook,
        `🏆 **${personaname}** vient de compléter **${gameName}** à 100% sur Crazy Achievement !`
      );
    }
    for (const badgeId of newBadges) {
      const badge = BADGES.find(b => b.id === badgeId);
      if (badge) sendDiscordNotification(webhook,
        `${badge.icon} **${personaname}** a débloqué le badge **${badge.label}** — ${badge.desc} !`
      );
    }
  }

  res.json({ success: true, newBadges, stats: allStats });
});

// ── GET /api/leaderboard ──────────────────────────────────────────────────────
router.get("/", requireAuth, (req, res) => {
  const ALLOWED = ["completed_games", "total_achievements", "completion_rate"];
  const sort   = ALLOWED.includes(req.query.sort) ? req.query.sort : "completed_games";
  const limit  = Math.min(parseInt(req.query.limit) || 50, 100);
  const offset = parseInt(req.query.offset) || 0;

  const players = db.prepare(`
    SELECT p.*,
      ROW_NUMBER() OVER (ORDER BY ${sort} DESC, last_synced ASC) as rank,
      (SELECT GROUP_CONCAT(badge_id) FROM player_badges WHERE steam_id=p.steam_id) as badge_ids
    FROM players p WHERE ${sort} > 0
    ORDER BY ${sort} DESC, last_synced ASC LIMIT ? OFFSET ?
  `).all(limit, offset).map(p => ({
    ...p, badge_ids: p.badge_ids ? p.badge_ids.split(",") : [],
  }));

  const total = db.prepare(`SELECT COUNT(*) as count FROM players WHERE ${sort} > 0`).get();
  res.json({ players, total: total.count, sort });
});

// ── GET /api/leaderboard/monthly ─────────────────────────────────────────────
router.get("/monthly", requireAuth, (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const results = db.prepare(`
    SELECT mc.steam_id, p.personaname, p.avatar, p.profileurl,
      COUNT(mc.appid) as completions_this_month,
      GROUP_CONCAT(mc.game_name, '||') as game_names
    FROM monthly_completions mc JOIN players p ON p.steam_id=mc.steam_id
    WHERE mc.completed_at >= ? GROUP BY mc.steam_id
    ORDER BY completions_this_month DESC LIMIT 20
  `).all(monthStart).map((r, i) => ({
    ...r, rank: i + 1, game_names: r.game_names ? r.game_names.split("||").slice(0, 5) : [],
  }));
  const monthName = now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  res.json({ players: results, month: monthName });
});

// ── GET /api/leaderboard/game/:appid ─────────────────────────────────────────
router.get("/game/:appid", requireAuth, (req, res) => {
  const results = db.prepare(`
    SELECT *, ROW_NUMBER() OVER (ORDER BY completed_at ASC) as rank
    FROM game_completions WHERE appid=? ORDER BY completed_at ASC LIMIT 50
  `).all(req.params.appid);
  res.json({ players: results, gameName: results[0]?.game_name || "", appid: req.params.appid });
});

// ── GET /api/leaderboard/me ───────────────────────────────────────────────────
router.get("/me", requireAuth, (req, res) => {
  const { steamId } = req.user;
  const player = db.prepare("SELECT * FROM players WHERE steam_id=?").get(steamId);
  if (!player) return res.json({ player: null, ranks: null, badges: [] });

  const ranks = {};
  for (const col of ["completed_games", "total_achievements", "completion_rate"]) {
    const r = db.prepare(`SELECT COUNT(*)+1 as rank FROM players WHERE ${col} > (SELECT ${col} FROM players WHERE steam_id=?)`).get(steamId);
    ranks[col] = r.rank;
  }

  const badgeIds = db.prepare("SELECT badge_id FROM player_badges WHERE steam_id=?").all(steamId).map(r => r.badge_id);
  const badges   = BADGES.filter(b => badgeIds.includes(b.id));

  res.json({ player, ranks, badges });
});

// ── GET /api/leaderboard/history/:steamId ────────────────────────────────────
router.get("/history/:steamId", requireAuth, (req, res) => {
  const history = db.prepare(`
    SELECT * FROM progression_history WHERE steam_id=?
    ORDER BY recorded_at ASC LIMIT 90
  `).all(req.params.steamId);
  res.json({ history });
});

// ── GET /api/leaderboard/badges ───────────────────────────────────────────────
router.get("/badges", requireAuth, (_req, res) => {
  res.json({ badges: BADGES });
});

// ── PUT /api/leaderboard/settings ─────────────────────────────────────────────
router.put("/settings", requireAuth, (req, res) => {
  const { steamId } = req.user;
  const { discord_webhook = "" } = req.body;

  // Basic URL validation
  if (discord_webhook && !discord_webhook.startsWith("https://discord.com/api/webhooks/")) {
    return res.status(400).json({ error: "URL webhook Discord invalide" });
  }

  db.prepare("UPDATE players SET discord_webhook=? WHERE steam_id=?").run(discord_webhook, steamId);
  res.json({ success: true });
});

export default router;
