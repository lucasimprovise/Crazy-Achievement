import { useEffect, useState } from "react";
import { useGameDetail } from "../hooks/useGameDetail.js";
import { useGuides }     from "../hooks/useGuides.js";
import AchievementRow    from "../components/AchievementRow.jsx";
import LoadingScreen     from "../components/LoadingScreen.jsx";
import { getPct }        from "../utils/helpers.js";

const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

const FILTERS = [
  { id: "all",        label: "TOUT"         },
  { id: "unlocked",   label: "DÉBLOQUÉS"    },
  { id: "locked",     label: "À DÉBLOQUER"  },
  { id: "with_guide", label: "AVEC GUIDE"   },
  { id: "rare",       label: "RARES (<15%)" },
];

export default function GameDetailPage({ game, onBack }) {
  const { achievements, loading: loadingAchievs, error: achievError, loadAchievements } = useGameDetail();
  const { guides, loading: loadingGuides, submitting, error: guideError, loadGuides, submitGuide, deleteGuide, voteGuide } = useGuides(String(game.appid));
  const [filter,  setFilter]  = useState("all");
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    loadAchievements(game.appid);
    loadGuides();
  }, [game.appid]);

  const achieved = achievements.filter(a => a.achieved).length;
  const total    = achievements.length;
  const pct      = getPct(achieved, total);

  const handleSubmitGuide = async (data) => {
    const result = await submitGuide(data);
    return result;
  };

  const filtered = achievements.filter(a => {
    if (search && !a.displayName.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === "unlocked")   return a.achieved;
    if (filter === "locked")     return !a.achieved;
    if (filter === "with_guide") return guides[a.apiName]?.length > 0;
    if (filter === "rare")       return a.rarity !== null && a.rarity <= 15;
    return true;
  });

  if (loadingAchievs) return <LoadingScreen message="CHARGEMENT DES SUCCÈS..." />;

  return (
    <div style={{ animation: "fadeIn .3s ease" }}>

      {/* Back + Header */}
      <div style={{ background: "var(--black2)", borderBottom: "3px solid var(--red)", padding: "1.5rem" }}>
        <button onClick={onBack} style={{
          display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none",
          color: "var(--white-muted)", fontFamily: "var(--font-sub)", fontSize: "0.75rem",
          letterSpacing: "2px", cursor: "pointer", marginBottom: "1rem",
          transition: "color .2s",
        }}
        onMouseOver={e => e.currentTarget.style.color = "var(--white)"}
        onMouseOut={e => e.currentTarget.style.color = "var(--white-muted)"}
        >
          <BackIcon /> RETOUR
        </button>

        <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
          <img src={game.img} alt={game.name} style={{ width: 120, height: 68, objectFit: "cover",
            border: "2px solid var(--red-dim)", flexShrink: 0 }}
            onError={e => e.target.style.display = "none"} />

          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", letterSpacing: "3px",
              color: "var(--white)", marginBottom: "8px" }}>
              {game.name}
            </h1>

            {/* Progress */}
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "8px" }}>
              <div style={{ flex: 1, maxWidth: 300, height: 4, background: "var(--black)" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? "var(--red)" : "var(--white-dim)",
                  boxShadow: pct === 100 ? "0 0 8px var(--red)" : "none", transition: "width .5s ease" }} />
              </div>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem",
                color: pct === 100 ? "var(--red)" : "var(--white)" }}>
                {pct}%
              </span>
              <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.8rem", color: "var(--white-muted)", letterSpacing: "1px" }}>
                {achieved}/{total} SUCCÈS
              </span>
            </div>

            {/* Stats row */}
            <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              {[
                { label: "Guides communautaires", value: Object.values(guides).flat().length },
                { label: "Succès rares (<15%)", value: achievements.filter(a => a.rarity !== null && a.rarity <= 15).length },
                { label: "Succès cachés", value: achievements.filter(a => a.hidden).length },
              ].map((s, i) => (
                <div key={i} style={{ fontFamily: "var(--font-sub)", fontSize: "0.75rem", letterSpacing: "1px" }}>
                  <span style={{ color: "var(--red)", fontFamily: "var(--font-display)", fontSize: "1.1rem" }}>{s.value}</span>
                  {" "}<span style={{ color: "var(--white-muted)" }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filters + Search */}
      <div style={{ background: "var(--black2)", padding: "1rem 1.5rem",
        display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap",
        borderBottom: "1px solid var(--black3)" }}>
        {FILTERS.map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)} style={{
            fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "2px",
            padding: "6px 14px", background: filter === f.id ? "var(--red)" : "transparent",
            border: `1px solid ${filter === f.id ? "var(--red)" : "var(--black4)"}`,
            color: filter === f.id ? "#fff" : "var(--white-muted)", cursor: "pointer",
            transition: "all .15s",
          }}>
            {f.label}
          </button>
        ))}
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher un succès..."
          style={{ marginLeft: "auto", padding: "6px 14px", background: "var(--black)",
            border: "1px solid var(--black4)", color: "var(--white)",
            fontFamily: "var(--font-sub)", fontSize: "0.8rem", letterSpacing: "1px", outline: "none",
            minWidth: 200 }}
          onFocus={e => e.target.style.borderColor = "var(--red)"}
          onBlur={e => e.target.style.borderColor = "var(--black4)"}
        />
      </div>

      {/* Achievement list */}
      {achievError ? (
        <div style={{ padding: "2rem 1.5rem", color: "var(--red)", fontFamily: "var(--font-sub)", letterSpacing: "1px" }}>
          ⚠ {achievError}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--white-muted)",
          fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.85rem" }}>
          AUCUN SUCCÈS TROUVÉ
        </div>
      ) : (
        <div style={{ background: "var(--black2)" }}>
          {filtered.map((a, i) => (
            <AchievementRow
              key={a.apiName}
              achievement={a}
              guides={guides[a.apiName] || []}
              onSubmitGuide={handleSubmitGuide}
              onVote={voteGuide}
              onDelete={deleteGuide}
              submitting={submitting}
              guideError={guideError}
            />
          ))}
        </div>
      )}
    </div>
  );
}
