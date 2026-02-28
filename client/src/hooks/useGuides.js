import { useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export const useGuides = (appid) => {
  const { getAuthHeaders }        = useAuth();
  const [guides, setGuides]       = useState({});  // { achievement_name: [guide, ...] }
  const [loading, setLoading]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState(null);

  const loadGuides = useCallback(async () => {
    if (!appid) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/guides/${appid}`, { headers: getAuthHeaders() });
      const data = await res.json();
      setGuides(data.guides || {});
    } catch (e) { setError(e.message); }
    setLoading(false);
  }, [appid, getAuthHeaders]);

  const submitGuide = async ({ achievement, link, note, difficulty, tags }) => {
    setSubmitting(true); setError(null);
    try {
      const res = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ appid, achievement, link, note, difficulty, tags }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      // Refresh
      await loadGuides();
      return { success: true };
    } catch (e) { setError(e.message); return { success: false, error: e.message }; }
    finally { setSubmitting(false); }
  };

  const deleteGuide = async (id) => {
    try {
      await fetch(`/api/guides/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      await loadGuides();
    } catch (e) { setError(e.message); }
  };

  const voteGuide = async (id, value) => {
    try {
      const res = await fetch(`/api/guides/${id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ value }),
      });
      const data = await res.json();
      // Update local state
      setGuides(prev => {
        const updated = { ...prev };
        for (const key of Object.keys(updated)) {
          updated[key] = updated[key].map(g =>
            g.id === id ? { ...g, votes: data.votes } : g
          );
        }
        return updated;
      });
    } catch (e) { setError(e.message); }
  };

  return { guides, loading, submitting, error, loadGuides, submitGuide, deleteGuide, voteGuide };
};
