import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export const useAISuggestions = () => {
  const { getAuthHeaders }              = useAuth();
  const [suggestions, setSuggestions]   = useState([]);
  const [analysis, setAnalysis]         = useState("");
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  const getSuggestions = async ({ completedGames, customPrompt = "" }) => {
    setLoading(true); setError(null); setSuggestions([]); setAnalysis("");
    try {
      const res = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ completedGames: completedGames.map(g => g.name), customPrompt }),
      });
      if (!res.ok) throw new Error("Erreur serveur IA");
      const data = await res.json();
      setSuggestions(data.suggestions || []);
      setAnalysis(data.analysis || "");
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  return { suggestions, analysis, loading, error, getSuggestions };
};
