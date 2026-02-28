import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export const useLeaderboard = () => {
  const { getAuthHeaders } = useAuth();
  const [data,    setData]    = useState({ players: [], total: 0 });
  const [monthly, setMonthly] = useState({ players: [], month: "" });
  const [myRanks, setMyRanks] = useState(null);
  const [gameTop, setGameTop] = useState({ players: [], gameName: "" });
  const [loading, setLoading] = useState(false);
  const [activeSort, setActiveSort] = useState("completed_games");

  const loadGlobal = useCallback(async (sort = "completed_games") => {
    setLoading(true); setActiveSort(sort);
    try {
      const res = await fetch(`/api/leaderboard?sort=${sort}&limit=50`, { headers: getAuthHeaders() });
      const json = await res.json();
      setData(json);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [getAuthHeaders]);

  const loadMonthly = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaderboard/monthly", { headers: getAuthHeaders() });
      setMonthly(await res.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [getAuthHeaders]);

  const loadMyRanks = useCallback(async () => {
    try {
      const res = await fetch("/api/leaderboard/me", { headers: getAuthHeaders() });
      const json = await res.json();
      setMyRanks(json);
    } catch (e) { console.error(e); }
  }, [getAuthHeaders]);

  const loadGameTop = useCallback(async (appid) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard/game/${appid}`, { headers: getAuthHeaders() });
      setGameTop(await res.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [getAuthHeaders]);

  const syncStats = useCallback(async ({ completedGames, allGames, rareAchievements }) => {
    try {
      await fetch("/api/leaderboard/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ completedGames, allGames, rareAchievements }),
      });
    } catch (e) { console.error("[Leaderboard sync]", e); }
  }, [getAuthHeaders]);

  return {
    data, monthly, myRanks, gameTop,
    loading, activeSort,
    loadGlobal, loadMonthly, loadMyRanks, loadGameTop, syncStats,
  };
};
