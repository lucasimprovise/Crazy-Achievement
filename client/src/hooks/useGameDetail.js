import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export const useGameDetail = () => {
  const { getAuthHeaders }            = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  const loadAchievements = useCallback(async (appid) => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/steam/achievements/${appid}/detail`, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Impossible de charger les succès");
      const data = await res.json();
      setAchievements(data.achievements || []);
    } catch (e) { setError(e.message); }
    setLoading(false);
  }, [getAuthHeaders]);

  return { achievements, loading, error, loadAchievements };
};
