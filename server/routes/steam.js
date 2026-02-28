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
  try {
    const data = await steamGet(
      `/IPlayerService/GetOwnedGames/v0001/?key=${KEY()}&steamid=${req.user.steamId}&include_appinfo=true&format=json`
    );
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

// ⚠️ Routes spécifiques AVANT la route paramétrique :appid

// GET /api/steam/achievements/batch?appids=...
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

// GET /api/steam/achievements/:appid/detail — liste complète avec noms, icones, rareté
router.get("/achievements/:appid/detail", requireAuth, async (req, res) => {
  const { appid } = req.params;
  const { steamId } = req.user;
  try {
    // Fetch player achievements (unlocked/locked)
    const playerData = await steamGet(
      `/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${KEY()}&steamid=${steamId}&l=french`
    );
    const playerAchievs = playerData.playerstats?.achievements || [];

    // Fetch global achievement percentages (rarity)
    let globalPcts = {};
    try {
      // v2 d'abord, puis v1 en fallback
      let globalRes = await fetch(`${STEAM}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=${appid}&key=${KEY()}&format=json`);
      if (!globalRes.ok) {
        globalRes = await fetch(`${STEAM}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0001/?gameid=${appid}&key=${KEY()}&format=json`);
      }
      if (globalRes.ok) {
        const text = await globalRes.text();
        if (text && text.trim() !== '{}') {
          const globalData = JSON.parse(text);
          const list = globalData.achievementpercentages?.achievements || [];
          console.log(`[Steam] Rarity data for ${appid}: ${list.length} entries`);
          for (const a of list) globalPcts[a.name] = a.percent;
        } else {
          console.log(`[Steam] Rarity: stats désactivées pour ${appid}`);
        }
      } else {
        console.log(`[Steam] Rarity indisponible pour ${appid} (${globalRes.status})`);
      }
    } catch (e) {
      console.log(`[Steam] Rarity fetch failed for ${appid}:`, e.message);
    }

    // Fetch schema (display names, descriptions, icons)
    let schema = {};
    try {
      const schemaData = await steamGet(
        `/ISteamUserStats/GetSchemaForGame/v2/?key=${KEY()}&appid=${appid}&l=french`
      );
      for (const a of (schemaData.game?.availableGameStats?.achievements || [])) {
        schema[a.name] = {
          displayName:  a.displayName || a.name,
          description:  a.description || "",
          icon:         a.icon || "",
          icongray:     a.icongray || "",
          hidden:       a.hidden === 1,
        };
      }
    } catch { /* schema non dispo */ }

    const achievements = playerAchievs.map(a => ({
      apiName:     a.apiname,
      achieved:    a.achieved === 1,
      unlocktime:  a.unlocktime || 0,
      displayName: schema[a.apiname]?.displayName || a.apiname,
      description: schema[a.apiname]?.description || "",
      icon:        a.achieved ? (schema[a.apiname]?.icon || "") : (schema[a.apiname]?.icongray || ""),
      hidden:      schema[a.apiname]?.hidden || false,
      rarity:      null,
    })).sort((a, b) => {
      // Tri : non débloqués d'abord, puis par rareté croissante
      if (a.achieved !== b.achieved) return a.achieved ? 1 : -1;
      if (a.rarity !== null && b.rarity !== null) return a.rarity - b.rarity;
      return 0;
    });

    res.json({ achievements });
  } catch (e) {
    console.error("[Steam] detail error:", e.message);
    res.status(500).json({ error: e.message });
  }
});

// GET /api/steam/achievements/:appid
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
