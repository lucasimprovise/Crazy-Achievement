import { useEffect, useState } from "react";
import LoadingScreen from "../components/LoadingScreen.jsx";

const TIER_LABELS = { 1: "OR", 2: "ARGENT", 3: "BRONZE" };
const TIER_COLORS = { 1: "#f5c518", 2: "#c0c0c0", 3: "#cd7f32" };

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);
const BackIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

// Mini sparkline chart — SVG pure
function Sparkline({ data, color = "var(--red)", height = 40 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 200, h = height;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  }).join(" ");
  const areaPoints = `0,${h} ` + points + ` ${w},${h}`;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill="url(#sg)"/>
      <polyline points={points} fill="none" stroke={color} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function StatCard({ label, value, rank, rankLabel, color = "var(--white)" }) {
  return (
    <div style={{ background: "var(--black3)", padding: "1rem", textAlign: "center",
      border: "1px solid var(--black4)", position: "relative", overflow: "hidden" }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "2rem", color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)",
        letterSpacing: "2px", marginTop: "4px" }}>{label}</div>
      {rank && (
        <div style={{ marginTop: "6px", fontFamily: "var(--font-display)", fontSize: "0.75rem",
          color: rank <= 3 ? TIER_COLORS[rank] : "var(--white-muted)" }}>
          #{rank} {rankLabel}
        </div>
      )}
    </div>
  );
}

function BadgeGrid({ badges, allBadges }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px,1fr))", gap: "8px" }}>
      {allBadges.map(b => {
        const earned = badges.some(eb => eb.id === b.id);
        return (
          <div key={b.id} style={{
            background: earned ? "var(--black3)" : "var(--black2)",
            border: `1px solid ${earned ? "var(--red-dim)" : "var(--black3)"}`,
            padding: "12px", display: "flex", flexDirection: "column", alignItems: "center",
            gap: "6px", opacity: earned ? 1 : 0.35,
            transition: "all .2s",
          }}>
            <span style={{ fontSize: "1.8rem", filter: earned ? "none" : "grayscale(1)" }}>{b.icon}</span>
            <div style={{ fontFamily: "var(--font-sub)", fontWeight: 700, fontSize: "0.75rem",
              letterSpacing: "1px", color: earned ? "var(--white)" : "var(--white-muted)", textAlign: "center" }}>
              {b.label}
            </div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "var(--white-muted)",
              textAlign: "center", lineHeight: 1.4 }}>
              {b.desc}
            </div>
            {earned && (
              <div style={{ fontFamily: "var(--font-display)", fontSize: "0.6rem", color: "var(--red)",
                letterSpacing: "2px" }}>DÉBLOQUÉ</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProgressionChart({ history }) {
  if (!history || history.length < 2) return (
    <div style={{ textAlign: "center", padding: "2rem", color: "var(--white-muted)",
      fontFamily: "var(--font-sub)", letterSpacing: "2px", fontSize: "0.75rem" }}>
      PAS ENCORE ASSEZ DE DONNÉES
    </div>
  );

  const completedData   = history.map(h => h.completed_games);
  const achievementsData = history.map(h => h.total_achievements);
  const dates = history.map(h => new Date(h.recorded_at).toLocaleDateString("fr-FR", { month: "short", day: "numeric" }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {[
        { label: "JEUX 100%",    data: completedData,    color: "var(--red)"     },
        { label: "TOTAL SUCCÈS", data: achievementsData, color: "var(--yellow)"  },
      ].map(({ label, data, color }) => {
        const max = Math.max(...data);
        const min = Math.min(...data);
        return (
          <div key={label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: "8px" }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem",
                color, letterSpacing: "3px" }}>{label}</span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", color }}>
                {max}
              </span>
            </div>
            <div style={{ width: "100%", overflowX: "auto" }}>
              <Sparkline data={data} color={color} height={50} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
              <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.6rem", color: "var(--white-muted)" }}>
                {dates[0]}
              </span>
              <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.6rem", color: "var(--white-muted)" }}>
                {dates[dates.length - 1]}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProfilePage({ steamId, onBack, isOwnProfile = false }) {
  const [data,     setData]     = useState(null);
  const [allBadges,setAllBadges]= useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [copied,   setCopied]   = useState(false);
  const [activeTab,setActiveTab]= useState("stats");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, badgesRes] = await Promise.all([
          fetch(`/api/profile/${steamId}`),
          fetch(`/api/leaderboard/badges`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("ca_token")}` }
          }),
        ]);
        if (!profileRes.ok) throw new Error((await profileRes.json()).error);
        setData(await profileRes.json());
        const bd = await badgesRes.json();
        setAllBadges(bd.badges || []);
      } catch (e) { setError(e.message); }
      setLoading(false);
    };
    load();
  }, [steamId]);

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}?profile=${steamId}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <LoadingScreen message="CHARGEMENT DU PROFIL..." />;
  if (error)   return (
    <div style={{ padding: "3rem", textAlign: "center", color: "var(--red)",
      fontFamily: "var(--font-sub)", letterSpacing: "2px" }}>
      ⚠ {error}
    </div>
  );

  const { player, ranks, badges, recent100, history } = data;
  const TABS = [
    { id: "stats",   label: "STATS"       },
    { id: "badges",  label: `BADGES (${badges.length}/${allBadges.length})`  },
    { id: "history", label: "PROGRESSION" },
    { id: "recent",  label: "RÉCENTS 100%" },
  ];

  return (
    <div style={{ animation: "fadeIn .3s ease" }}>

      {/* Back */}
      {onBack && (
        <div style={{ padding: "1rem 1.5rem", background: "var(--black2)",
          borderBottom: "1px solid var(--black3)" }}>
          <button onClick={onBack} style={{
            display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none",
            color: "var(--white-muted)", fontFamily: "var(--font-sub)", fontSize: "0.75rem",
            letterSpacing: "2px", cursor: "pointer", transition: "color .2s",
          }}
          onMouseOver={e => e.currentTarget.style.color = "var(--white)"}
          onMouseOut={e => e.currentTarget.style.color = "var(--white-muted)"}
          >
            <BackIcon /> RETOUR
          </button>
        </div>
      )}

      {/* Hero header */}
      <div style={{
        background: "linear-gradient(135deg, var(--black2) 0%, var(--black) 100%)",
        borderBottom: "3px solid var(--red)",
        padding: "2rem 1.5rem",
        position: "relative", overflow: "hidden",
      }}>
        {/* BG diagonal accent */}
        <div style={{ position: "absolute", top: 0, right: 0, width: 300, height: "100%",
          background: "linear-gradient(135deg, transparent 60%, rgba(204,0,0,0.06))",
          pointerEvents: "none" }} />

        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
          {/* Avatar */}
          {player.avatar ? (
            <img src={player.avatar} alt="" style={{
              width: 80, height: 80, flexShrink: 0,
              border: "3px solid var(--red)",
              clipPath: "polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)",
            }} />
          ) : (
            <div style={{ width: 80, height: 80, background: "var(--black3)", border: "3px solid var(--red)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", flexShrink: 0 }}>👤</div>
          )}

          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--red)",
              letterSpacing: "4px", marginBottom: "4px" }}>◈ PROFIL CHASSEUR</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", letterSpacing: "3px",
              color: "var(--white)", lineHeight: 1, marginBottom: "8px" }}>
              {player.personaname}
            </h1>

            {/* Badge previews */}
            {badges.length > 0 && (
              <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "8px" }}>
                {badges.slice(0, 8).map(b => (
                  <span key={b.id} title={b.label} style={{ fontSize: "1.2rem" }}>{b.icon}</span>
                ))}
                {badges.length > 8 && (
                  <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem",
                    color: "var(--white-muted)", alignSelf: "center" }}>+{badges.length - 8}</span>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button onClick={copyLink} style={{
                display: "flex", alignItems: "center", gap: "6px",
                fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "2px",
                padding: "6px 14px", background: copied ? "var(--red)" : "transparent",
                border: `1px solid ${copied ? "var(--red)" : "var(--black4)"}`,
                color: copied ? "#fff" : "var(--white-muted)", cursor: "pointer", transition: "all .2s",
              }}>
                <CopyIcon /> {copied ? "LIEN COPIÉ !" : "PARTAGER LE PROFIL"}
              </button>
              {player.profileurl && (
                <a href={player.profileurl} target="_blank" rel="noopener noreferrer" style={{
                  display: "flex", alignItems: "center", gap: "6px",
                  fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "2px",
                  padding: "6px 14px", background: "transparent", border: "1px solid var(--black4)",
                  color: "var(--white-muted)", textDecoration: "none", transition: "all .2s",
                }}
                onMouseOver={e => { e.currentTarget.style.borderColor="var(--red)"; e.currentTarget.style.color="var(--red)"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor="var(--black4)"; e.currentTarget.style.color="var(--white-muted)"; }}
                >
                  VOIR SUR STEAM ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", background: "var(--black2)", borderBottom: "1px solid var(--black3)",
        padding: "0 1.5rem", overflowX: "auto" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            fontFamily: "var(--font-sub)", fontSize: "0.72rem", letterSpacing: "2px",
            padding: "12px 16px", background: "none", border: "none", cursor: "pointer",
            color: activeTab === t.id ? "var(--red)" : "var(--white-muted)",
            borderBottom: `2px solid ${activeTab === t.id ? "var(--red)" : "transparent"}`,
            transition: "all .2s", whiteSpace: "nowrap", marginBottom: "-1px",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: "1.5rem", background: "var(--black2)" }}>

        {/* ── Stats ── */}
        {activeTab === "stats" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: "2px" }}>
              <StatCard label="JEUX 100%"    value={player.completed_games}   rank={ranks.completed_games}   rankLabel="mondial" color="var(--red)" />
              <StatCard label="TOTAL SUCCÈS" value={player.total_achievements?.toLocaleString("fr-FR")} rank={ranks.total_achievements} rankLabel="mondial" color="var(--yellow)" />
              <StatCard label="TAUX GLOBAL"  value={`${player.completion_rate}%`} rank={ranks.completion_rate} rankLabel="mondial" color="var(--white)" />
              <StatCard label="JEUX SUIVIS"  value={player.games_with_achievs} color="var(--white-muted)" />
            </div>
            <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)",
              letterSpacing: "1px", textAlign: "right" }}>
              Dernière sync : {new Date(player.last_synced).toLocaleDateString("fr-FR")}
            </div>
          </div>
        )}

        {/* ── Badges ── */}
        {activeTab === "badges" && (
          <div>
            <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.75rem", color: "var(--white-muted)",
              letterSpacing: "2px", marginBottom: "1.5rem" }}>
              {badges.length} / {allBadges.length} badges débloqués
            </div>
            <BadgeGrid badges={badges} allBadges={allBadges} />
          </div>
        )}

        {/* ── Progression ── */}
        {activeTab === "history" && (
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--red)",
              letterSpacing: "4px", marginBottom: "1.5rem" }}>
              ◈ ÉVOLUTION SUR LES 90 DERNIERS JOURS
            </div>
            <ProgressionChart history={history} />
          </div>
        )}

        {/* ── Récents 100% ── */}
        {activeTab === "recent" && (
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--red)",
              letterSpacing: "4px", marginBottom: "1.5rem" }}>
              ◈ DERNIERS JEUX COMPLÉTÉS À 100%
            </div>
            {recent100.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2rem", color: "var(--white-muted)",
                fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.85rem" }}>
                AUCUN JEU COMPLÉTÉ POUR L'INSTANT
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: "8px" }}>
                {recent100.map((g, i) => (
                  <div key={i} style={{ background: "var(--black3)", border: "1px solid var(--red-dim)",
                    padding: "12px", display: "flex", gap: "12px", alignItems: "center",
                    animation: `fadeUp .3s ease ${i * 0.05}s both` }}>
                    <img
                      src={`https://cdn.cloudflare.steamstatic.com/steam/apps/${g.appid}/header.jpg`}
                      alt="" style={{ width: 64, height: 36, objectFit: "cover", flexShrink: 0,
                        border: "1px solid var(--red-dim)" }}
                      onError={e => e.target.style.display = "none"}
                    />
                    <div>
                      <div style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.85rem",
                        color: "var(--white)", letterSpacing: "1px" }}>{g.game_name}</div>
                      <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem",
                        color: "var(--red)", letterSpacing: "1px", marginTop: "2px" }}>
                        🏆 100%
                      </div>
                      <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.6rem",
                        color: "var(--white-muted)", letterSpacing: "1px" }}>
                        {new Date(g.completed_at).toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
