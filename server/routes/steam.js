import express from "express";
import fetch from "node-fetch";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();
const STEAM = "https://api.steampowered.com";
const KEY   = () => process.env.STEAM_API_KEY;

const steamGet = async (endpoint) => {
  const res = await fetch(`${STEAM}${endpoint}`);
  if (!res.ok) throw new Error(`Steam API error ${res.status}`);
  return res.json();
};

// GET /api/steam/games
router.get("/games", requireAuth, async (req, res) => {
  console.log(`[Steam] Chargement jeux pour steamId: ${req.user.steamId}`);
  console.log(`[Steam] API Key définie: ${!!process.env.STEAM_API_KEY}`);
  try {
    const url = `/IPlayerService/GetOwnedGames/v0001/?key=${KEY()}&steamid=${req.user.steamId}&include_appinfo=true&format=json`;
    const data = await steamGet(url);
    console.log(`[Steam] Réponse brute:`, JSON.stringify(data.response).slice(0, 200));
    const games = (data.response?.games || []).map(g => ({
      appid:    g.appid,
      name:     g.name,
      playtime: g.playtime_forever,
      img:      `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/header.jpg`,
    }));
    console.log(`[Steam] ${games.length} jeux trouvés`);
    res.json({ games });
  } catch (e) {
    console.error("[Steam] ERREUR /games:", e.message);
    res.status(500).json({ error: e.message });
  }
});

// ⚠️ batch AVANT :appid pour éviter le conflit de routing
router.get("/achievements/batch", requireAuth, async (req, res) => {
  const appids = (req.query.appids || "").split(",").filter(Boolean).slice(0, 100);
  const results = await Promise.allSettled(
    appids.map(async appid => {
      try {
        const data = await steamGet(
          `/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${KEY()}&steamid=${req.user.steamId}`
        );
        const list = data.playerstats?.achievements || [];
        return { appid, achieved: list.filter(a => a.achieved).length, total: list.length };
      } catch { return { appid, achieved: 0, total: 0 }; }
    })
  );
  res.json({ results: results.map(r => r.status === "fulfilled" ? r.value : { appid: null, achieved: 0, total: 0 }) });
});

router.get("/achievements/:appid", requireAuth, async (req, res) => {
  const { appid } = req.params;
  try {
    const data = await steamGet(
      `/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${KEY()}&steamid=${req.user.steamId}`
    );
    const list = data.playerstats?.achievements || [];
    res.json({ appid, achieved: list.filter(a => a.achieved).length, total: list.length });
  } catch { res.json({ appid, achieved: 0, total: 0 }); }
});

export default router;
