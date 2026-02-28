import { useState, useEffect } from "react";
import { useSteamData }      from "../hooks/useSteamData.js";
import { useAISuggestions }  from "../hooks/useAISuggestions.js";
import StatsBar              from "../components/StatsBar.jsx";
import GameCard              from "../components/GameCard.jsx";
import CompletedCard         from "../components/CompletedCard.jsx";
import SuggestionCard        from "../components/SuggestionCard.jsx";
import LoadingScreen         from "../components/LoadingScreen.jsx";
import { getPct }            from "../utils/helpers.js";

const ZapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

export default function DashboardPage({ activeTab }) {
  const { games, loadAll, loadingGames, loadingAchievs, progress, error } = useSteamData();
  const { suggestions, analysis, loading: aiLoading, error: aiError, getSuggestions } = useAISuggestions();
  const [search,      setSearch]      = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  useEffect(() => { loadAll(); }, []);

  const completedGames  = games.filter(g => g.total > 0 && g.achieved === g.total);
  const inProgressGames = games.filter(g => g.total > 0 && g.achieved > 0 && g.achieved < g.total);

  const filteredGames = (
    activeTab === "completed"  ? completedGames  :
    activeTab === "inprogress" ? inProgressGames :
    games.filter(g => g.total > 0)
  ).filter(g => g.name.toLowerCase().includes(search.toLowerCase()))
   .sort((a, b) => getPct(b.achieved, b.total) - getPct(a.achieved, a.total));

  // ── Loading states ──
  if (loadingGames) return <LoadingScreen message="CHARGEMENT DE TA BIBLIOTHÈQUE..." />;
  if (loadingAchievs) return <LoadingScreen message="ANALYSE DES SUCCÈS..." progress={progress} />;
  if (error) return (
    <div style={{ textAlign: "center", padding: "4rem", color: "var(--red)",
      fontFamily: "var(--font-sub)", letterSpacing: "2px" }}>
      ⚠ ERREUR : {error}
    </div>
  );

  // ── Suggestions tab ──
  if (activeTab === "suggestions") return (
    <div style={{ animation: "fadeIn .3s ease" }}>
      {/* Analysis card */}
      <div style={{
        background: "var(--black2)", borderLeft: "3px solid var(--red)",
        padding: "2rem", marginBottom: "2px",
        clipPath: "polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%)",
      }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "0.75rem", color: "var(--red)",
          letterSpacing: "4px", marginBottom: "1rem" }}>
          ◈ MOTEUR DE SUGGESTIONS — CLAUDE AI
        </div>

        {completedGames.length > 0 && (
          <p style={{ fontFamily: "var(--font-sub)", fontSize: "0.9rem", color: "var(--white-dim)",
            letterSpacing: "1px", marginBottom: "1.5rem", lineHeight: 1.6 }}>
            <span style={{ color: "var(--red)", fontWeight: 700 }}>{completedGames.length} jeux 100%</span> détectés :{" "}
            {completedGames.slice(0, 4).map(g => g.name).join(", ")}
            {completedGames.length > 4 && ` +${completedGames.length - 4} autres`}
          </p>
        )}

        {/* Custom prompt */}
        <div style={{ display: "flex", gap: "0px" }}>
          <input value={customPrompt} onChange={e => setCustomPrompt(e.target.value)}
            onKeyDown={e => e.key === "Enter" && getSuggestions({ completedGames, customPrompt })}
            placeholder="Ex: Je veux des RPGs courts, succès solo, préférence narrative..."
            style={{
              flex: 1, padding: "14px 18px",
              background: "var(--black)", border: "1px solid var(--black4)", borderRight: "none",
              color: "var(--white)", fontFamily: "var(--font-sub)", fontSize: "0.9rem",
              letterSpacing: "1px", outline: "none",
            }}
            onFocus={e => e.target.style.borderColor = "var(--red)"}
            onBlur={e => e.target.style.borderColor = "var(--black4)"}
          />
          <button onClick={() => getSuggestions({ completedGames, customPrompt })}
            disabled={aiLoading}
            style={{
              padding: "14px 24px", background: "var(--red)", border: "none",
              color: "#fff", fontFamily: "var(--font-display)", fontSize: "0.9rem",
              letterSpacing: "3px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px",
              transition: "all .2s", whiteSpace: "nowrap",
              opacity: aiLoading ? .5 : 1,
            }}
            onMouseOver={e => !aiLoading && (e.currentTarget.style.background = "var(--red-bright)")}
            onMouseOut={e => (e.currentTarget.style.background = "var(--red)")}>
            <ZapIcon /> {aiLoading ? "ANALYSE..." : "ANALYSER"}
          </button>
        </div>
      </div>

      {/* AI loading */}
      {aiLoading && <LoadingScreen message="CLAUDE ANALYSE TON PROFIL..." />}

      {/* Analysis text */}
      {analysis && !aiLoading && (
        <div style={{ background: "var(--black2)", borderLeft: "3px solid var(--yellow)",
          padding: "1.25rem 1.5rem", margin: "2px 0",
          fontFamily: "var(--font-sub)", fontSize: "0.95rem", color: "var(--white-dim)",
          letterSpacing: "1px", lineHeight: 1.7 }}>
          <span style={{ color: "var(--yellow)", letterSpacing: "3px", fontSize: "0.7rem", display: "block", marginBottom: "8px" }}>
            ◈ PROFIL DU CHASSEUR
          </span>
          {analysis}
        </div>
      )}

      {/* Suggestions grid */}
      {suggestions.length > 0 && !aiLoading && (
        <div>
          <div style={{ background: "var(--black2)", padding: "1rem 1.5rem", marginBottom: "2px",
            display: "flex", alignItems: "center", gap: "12px", borderBottom: "2px solid var(--red)" }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", letterSpacing: "4px" }}>
              RECOMMANDATIONS
            </span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", letterSpacing: "3px",
              padding: "3px 10px", background: "var(--red)", color: "#fff" }}>
              {suggestions.length} JEUX
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: "2px" }}>
            {suggestions.map((s, i) => (
              <SuggestionCard key={i} suggestion={s} rank={i + 1} delay={i * 0.07} />
            ))}
          </div>
        </div>
      )}

      {aiError && (
        <div style={{ padding: "1.5rem", background: "rgba(204,0,0,0.08)", borderLeft: "3px solid var(--red)",
          fontFamily: "var(--font-sub)", color: "var(--red)", letterSpacing: "1px" }}>
          ⚠ {aiError}
        </div>
      )}

      {!aiLoading && !suggestions.length && !analysis && (
        <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)",
          fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.9rem" }}>
          ⚡ LANCE L'ANALYSE POUR DES RECOMMANDATIONS PERSONNALISÉES
        </div>
      )}
    </div>
  );

  // ── Games tabs ──
  return (
    <div>
      <StatsBar games={games} />

      {/* Search */}
      {activeTab !== "completed" && (
        <div style={{ display: "flex", alignItems: "center", gap: "12px",
          background: "var(--black2)", padding: "10px 16px", margin: "2px 0",
          borderBottom: "1px solid var(--black4)" }}>
          <SearchIcon />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un jeu..."
            style={{ flex: 1, background: "none", border: "none", outline: "none",
              color: "var(--white)", fontFamily: "var(--font-sub)", fontSize: "0.95rem", letterSpacing: "1px" }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ background: "none", border: "none",
              color: "var(--white-muted)", cursor: "pointer", fontFamily: "var(--font-sub)", fontSize: "0.8rem" }}>
              ✕
            </button>
          )}
        </div>
      )}

      {/* Section label */}
      <div style={{ background: "var(--black2)", padding: "0.75rem 1.5rem", marginBottom: "2px",
        display: "flex", alignItems: "center", gap: "12px", borderBottom: "2px solid var(--red)" }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", letterSpacing: "4px" }}>
          {activeTab === "completed"  ? "JEUX COMPLÉTÉS À 100%" :
           activeTab === "inprogress" ? "EN PROGRESSION"         : "BIBLIOTHÈQUE"}
        </span>
        <span style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", letterSpacing: "2px",
          padding: "3px 10px", background: "var(--red)", color: "#fff" }}>
          {filteredGames.length} JEUX
        </span>
      </div>

      {filteredGames.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)",
          fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.9rem" }}>
          AUCUN JEU TROUVÉ
        </div>
      ) : activeTab === "completed" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px,1fr))", gap: "2px" }}>
          {filteredGames.map((g, i) => <CompletedCard key={g.appid} game={g} index={i} />)}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: "2px" }}>
          {filteredGames.map((g, i) => <GameCard key={g.appid} game={g} index={i} />)}
        </div>
      )}
    </div>
  );
}
