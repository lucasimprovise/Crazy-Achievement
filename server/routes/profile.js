/**
 * Public profile — accessible sans auth pour le partage
 * GET /api/profile/:steamId
 */
import express from "express";
import db from "../database.js";
import { BADGES } from "../badges.js";

const router = express.Router();

router.get("/:steamId", (req, res) => {
  const { steamId } = req.params;
  const player = db.prepare("SELECT steam_id, personaname, avatar, profileurl, completed_games, total_achievements, completion_rate, games_with_achievs, last_synced FROM players WHERE steam_id=?").get(steamId);

  if (!player) return res.status(404).json({ error: "Joueur non trouvé. Ce joueur doit d'abord se connecter sur Crazy Achievement." });

  // Ranks
  const ranks = {};
  for (const col of ["completed_games", "total_achievements", "completion_rate"]) {
    const r = db.prepare(`SELECT COUNT(*)+1 as rank FROM players WHERE ${col} > (SELECT ${col} FROM players WHERE steam_id=?)`).get(steamId);
    ranks[col] = r.rank;
  }

  // Badges
  const badgeIds = db.prepare("SELECT badge_id FROM player_badges WHERE steam_id=?").all(steamId).map(r => r.badge_id);
  const badges   = BADGES.filter(b => badgeIds.includes(b.id));

  // Recent 100% completions
  const recent100 = db.prepare(`
    SELECT appid, game_name, completed_at FROM monthly_completions
    WHERE steam_id=? ORDER BY completed_at DESC LIMIT 6
  `).all(steamId);

  // Progression history (last 30 points)
  const history = db.prepare(`
    SELECT * FROM progression_history WHERE steam_id=? ORDER BY recorded_at DESC LIMIT 30
  `).all(steamId).reverse();

  res.json({ player, ranks, badges, recent100, history });
});

export default router;
