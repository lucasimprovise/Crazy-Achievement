import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { chunk } from "../utils/helpers.js";

const BATCH_SIZE = 20;
const MAX_GAMES  = 150;

export const useSteamData = ({ onSyncLeaderboard } = {}) => {
  const { getAuthHeaders }                  = useAuth();
  const [games, setGames]                   = useState([]);
  const [loadingGames, setLoadingGames]     = useState(false);
  const [loadingAchievs, setLoadingAchievs] = useState(false);
  const [progress, setProgress]             = useState(0);
  const [error, setError]                   = useState(null);

  const loadGames = useCallback(async () => {
    setLoadingGames(true); setError(null);
    try {
      const res = await fetch("/api/steam/games", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Impossible de charger les jeux");
      const { games: rawGames } = await res.json();
      const sorted = rawGames.sort((a, b) => b.playtime - a.playtime).slice(0, MAX_GAMES);
      setGames(sorted.map(g => ({ ...g, achieved: null, total: null })));
      setLoadingGames(false);
      return sorted;
    } catch (e) { setError(e.message); setLoadingGames(false); return []; }
  }, [getAuthHeaders]);

  const loadAchievements = useCallback(async (gamesList) => {
    if (!gamesList?.length) return;
    setLoadingAchievs(true); setProgress(0);
    const batches = chunk(gamesList.map(g => g.appid), BATCH_SIZE);
    const results = {};

    for (let i = 0; i < batches.length; i++) {
      const appids = batches[i].join(",");
      try {
        const res = await fetch(`/api/steam/achievements/batch?appids=${appids}`, { headers: getAuthHeaders() });
        if (res.ok) {
          const { results: batch } = await res.json();
          batch.forEach(r => { if (r.appid) results[r.appid] = r; });
        }
      } catch { /* skip */ }
      setProgress(Math.round(((i + 1) / batches.length) * 100));
    }

    const enriched = gamesList.map(g => ({
      ...g, ...(results[g.appid] || { achieved: 0, total: 0 }),
    }));
    setGames(enriched);
    setLoadingAchievs(false);

    // Auto-sync leaderboard stats
    if (onSyncLeaderboard) {
      const completedGames = enriched.filter(g => g.total > 0 && g.achieved === g.total);
      const allGames       = enriched.filter(g => g.total > 0);
      // Rare achievements: we don't have rarity data here, approximate from % unlocked
      onSyncLeaderboard({
        completedGames: completedGames.map(g => ({ appid: g.appid, name: g.name, total: g.total })),
        allGames:       allGames.map(g => ({ appid: g.appid, achieved: g.achieved, total: g.total })),
        rareAchievements: 0, // updated separately when detail page loads
      });
    }

    return enriched;
  }, [getAuthHeaders, onSyncLeaderboard]);

  const loadAll = useCallback(async () => {
    const gamesList = await loadGames();
    await loadAchievements(gamesList);
  }, [loadGames, loadAchievements]);

  return { games, loadAll, loadingGames, loadingAchievs, progress, error };
};
