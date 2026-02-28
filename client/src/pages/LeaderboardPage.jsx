import { useState, useEffect } from "react";
import { useLeaderboard } from "../hooks/useLeaderboard.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useAuth } from "../context/AuthContext.jsx";

// ── Icons ─────────────────────────────────────────────────────────────────────
const CrownIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M2 19h20v2H2zm18-9l-4 4-4-8-4 8-4-4-2 7h20l-2-7z"/>
  </svg>
);
const TrophyIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 15c-4.41 0-8-3.59-8-8V4h16v3c0 4.41-3.59 8-8 8zM5 4v3c0 3.31 2.69 6 6 6s6-2.69 6-6V4H5zM8 22h8v-2H8v2zm2-4h4v-2h-4v2z"/>
  </svg>
);
const StarIcon = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

// ── Rank medal colors ─────────────────────────────────────────────────────────
const MEDAL = {
  1: { color: "#f5c518", glow: "rgba(245,197,24,0.3)",  label: "1er"  },
  2: { color: "#c0c0c0", glow: "rgba(192,192,192,0.25)", label: "2ème" },
  3: { color: "#cd7f32", glow: "rgba(205,127,50,0.25)",  label: "3ème" },
};

const SORT_OPTIONS = [
  { id: "completed_games",    label: "JEUX 100%",    icon: <TrophyIcon /> },
  { id: "total_achievements", label: "TOTAL SUCCÈS", icon: <StarIcon />   },
  { id: "completion_rate",    label: "TAUX %",       icon: "📊"           },
];

const TABS = [
  { id: "global",  label: "CLASSEMENT GLOBAL" },
  { id: "monthly", label: "TOP DU MOIS"        },
];

// ── Player row ────────────────────────────────────────────────────────────────
function PlayerRow({ player, sort, isMe, delay = 0 }) {
  const medal = MEDAL[player.rank];

  const mainValue = {
    completed_games:    `${player.completed_games} jeux 100%`,
    total_achievements: `${player.total_achievements?.toLocaleString("fr-FR")} succès`,
    rare_achievements:  `${player.rare_achievements} rares`,
    completion_rate:    `${player.completion_rate}%`,
  }[sort] || "";

  const subValues = [
    player.completed_games    != null && sort !== "completed_games"    && `${player.completed_games} 100%`,
    player.total_achievements != null && sort !== "total_achievements" && `${player.total_achievements?.toLocaleString("fr-FR")} succès`,
    player.completion_rate    != null && sort !== "completion_rate"    && `${player.completion_rate}% taux`,
  ].filter(Boolean).slice(0, 2);

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "1rem",
      padding: "1rem 1.5rem",
      background: isMe ? "rgba(204,0,0,0.08)" : "transparent",
      borderLeft: isMe ? "3px solid var(--red)" : "3px solid transparent",
      borderBottom: "1px solid var(--black3)",
      animation: `fadeUp .3s ease ${delay}s both`,
      transition: "background .2s",
    }}
    onMouseOver={e => { if (!isMe) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
    onMouseOut={e => { if (!isMe) e.currentTarget.style.background = "transparent"; }}
    >
      {/* Rank */}
      <div style={{ width: 52, flexShrink: 0, textAlign: "center" }}>
        {medal ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
            <div style={{ color: medal.color, filter: `drop-shadow(0 0 6px ${medal.glow})` }}>
              <CrownIcon size={20} />
            </div>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "0.75rem", color: medal.color }}>
              {medal.label}
            </span>
          </div>
        ) : (
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem",
            color: player.rank <= 10 ? "var(--white-dim)" : "var(--white-muted)" }}>
            #{player.rank}
          </span>
        )}
      </div>

      {/* Avatar + Name */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
        {player.avatar ? (
          <img src={player.avatar} alt="" style={{
            width: 40, height: 40, flexShrink: 0,
            border: `2px solid ${isMe ? "var(--red)" : medal ? medal.color : "var(--black4)"}`,
            clipPath: "polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)",
          }} />
        ) : (
          <div style={{ width: 40, height: 40, background: "var(--black3)",
            border: "2px solid var(--black4)", display: "flex", alignItems: "center",
            justifyContent: "center", color: "var(--white-muted)", fontSize: "1.1rem", flexShrink: 0 }}>
            👤
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.95rem",
            letterSpacing: "1px", color: isMe ? "var(--red-bright)" : "var(--white)",
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            display: "flex", alignItems: "center", gap: "8px" }}>
            {player.personaname}
            {isMe && (
              <span style={{ fontFamily: "var(--font-display)", fontSize: "0.6rem", letterSpacing: "2px",
                padding: "1px 6px", background: "var(--red)", color: "#fff" }}>TOI</span>
            )}
          </div>
          <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)",
            letterSpacing: "1px", marginTop: "2px" }}>
            {subValues.join(" · ")}
          </div>
        </div>
      </div>

      {/* Main value */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem",
          color: medal ? medal.color : isMe ? "var(--red)" : "var(--white)",
          textShadow: medal ? `0 0 12px ${medal.glow}` : "none", lineHeight: 1 }}>
          {mainValue.split(" ")[0]}
        </div>
        <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)",
          letterSpacing: "1px" }}>
          {mainValue.split(" ").slice(1).join(" ")}
        </div>
      </div>
    </div>
  );
}

// ── Monthly row ───────────────────────────────────────────────────────────────
function MonthlyRow({ player, isMe, delay = 0 }) {
  const medal = MEDAL[player.rank];
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: "1rem",
      padding: "1rem 1.5rem",
      background: isMe ? "rgba(204,0,0,0.08)" : "transparent",
      borderLeft: isMe ? "3px solid var(--red)" : "3px solid transparent",
      borderBottom: "1px solid var(--black3)",
      animation: `fadeUp .3s ease ${delay}s both`,
    }}>
      {/* Rank */}
      <div style={{ width: 52, flexShrink: 0, textAlign: "center" }}>
        {medal ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
            <div style={{ color: medal.color }}><CrownIcon size={20} /></div>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "0.75rem", color: medal.color }}>{medal.label}</span>
          </div>
        ) : (
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--white-muted)" }}>#{player.rank}</span>
        )}
      </div>

      {/* Avatar + Name */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
        {player.avatar ? (
          <img src={player.avatar} alt="" style={{ width: 40, height: 40, flexShrink: 0,
            border: `2px solid ${medal ? medal.color : "var(--black4)"}`,
            clipPath: "polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)" }} />
        ) : (
          <div style={{ width: 40, height: 40, background: "var(--black3)", border: "2px solid var(--black4)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>👤</div>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.95rem",
            letterSpacing: "1px", color: isMe ? "var(--red-bright)" : "var(--white)" }}>
            {player.personaname}
            {isMe && <span style={{ marginLeft: 8, fontFamily: "var(--font-display)", fontSize: "0.6rem",
              letterSpacing: "2px", padding: "1px 6px", background: "var(--red)", color: "#fff" }}>TOI</span>}
          </div>
          <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)",
            letterSpacing: "1px", marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {player.game_names?.slice(0, 3).join(", ")}
            {player.game_names?.length > 3 && ` +${player.game_names.length - 3}`}
          </div>
        </div>
      </div>

      {/* Count */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem",
          color: medal ? medal.color : "var(--white)", lineHeight: 1 }}>
          {player.completions_this_month}
        </div>
        <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)", letterSpacing: "1px" }}>
          100% CE MOIS
        </div>
      </div>
    </div>
  );
}

// ── My ranks card ─────────────────────────────────────────────────────────────
function MyRanksCard({ myRanks }) {
  if (!myRanks?.player) return null;
  const { player, ranks } = myRanks;
  const items = [
    { label: "Jeux 100%",    rank: ranks.completed_games,    value: player.completed_games    },
    { label: "Total succès", rank: ranks.total_achievements, value: player.total_achievements?.toLocaleString("fr-FR") },
    { label: "Rares",        rank: ranks.rare_achievements,  value: player.rare_achievements  },
    { label: "Taux",         rank: ranks.completion_rate,    value: `${player.completion_rate}%` },
  ];

  return (
    <div style={{ background: "var(--black2)", borderTop: "2px solid var(--red)",
      padding: "1.25rem 1.5rem", marginBottom: "2px", animation: "fadeUp .4s ease" }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", letterSpacing: "4px",
        color: "var(--red)", marginBottom: "1rem" }}>
        ◈ TES CLASSEMENTS
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "2px" }}>
        {items.map((item, i) => (
          <div key={i} style={{ background: "var(--black3)", padding: "0.75rem 1rem", textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem",
              color: item.rank <= 3 ? MEDAL[item.rank]?.color : item.rank <= 10 ? "var(--yellow)" : "var(--white)" }}>
              #{item.rank}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: "var(--white-dim)" }}>
              {item.value}
            </div>
            <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)",
              letterSpacing: "2px", textTransform: "uppercase" }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Leaderboard Page ─────────────────────────────────────────────────────
export default function LeaderboardPage() {
  const { user } = useAuth();
  const { data, monthly, myRanks, loading, activeSort,
          loadGlobal, loadMonthly, loadMyRanks } = useLeaderboard();
  const [tab, setTab] = useState("global");

  useEffect(() => {
    loadGlobal("completed_games");
    loadMonthly();
    loadMyRanks();
  }, []);

  const handleSort = (sort) => loadGlobal(sort);

  return (
    <div style={{ animation: "fadeIn .3s ease" }}>

      {/* Header */}
      <div style={{ background: "var(--black2)", borderBottom: "3px solid var(--red)",
        padding: "1.5rem 2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--red)",
            letterSpacing: "4px", marginBottom: "4px" }}>◈ PHANTOM HUNTERS</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.5rem", letterSpacing: "4px",
            color: "var(--white)", lineHeight: 1 }}>LEADERBOARD</h1>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "8px", alignItems: "center" }}>
          <CrownIcon size={32} />
        </div>
      </div>

      {/* My ranks */}
      <MyRanksCard myRanks={myRanks} />

      {/* Tabs */}
      <div style={{ display: "flex", background: "var(--black2)", borderBottom: "1px solid var(--black3)",
        padding: "0 1.5rem" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            fontFamily: "var(--font-sub)", fontSize: "0.75rem", letterSpacing: "3px",
            padding: "12px 20px", background: "none", border: "none", cursor: "pointer",
            color: tab === t.id ? "var(--red)" : "var(--white-muted)",
            borderBottom: `2px solid ${tab === t.id ? "var(--red)" : "transparent"}`,
            transition: "all .2s", marginBottom: "-1px",
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Sort options — global only */}
      {tab === "global" && (
        <div style={{ background: "var(--black2)", padding: "0.75rem 1.5rem",
          display: "flex", gap: "6px", flexWrap: "wrap", borderBottom: "1px solid var(--black3)" }}>
          {SORT_OPTIONS.map(s => (
            <button key={s.id} onClick={() => handleSort(s.id)} style={{
              display: "flex", alignItems: "center", gap: "6px",
              fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "2px",
              padding: "6px 14px", cursor: "pointer", transition: "all .15s",
              background: activeSort === s.id ? "var(--red)" : "transparent",
              border: `1px solid ${activeSort === s.id ? "var(--red)" : "var(--black4)"}`,
              color: activeSort === s.id ? "#fff" : "var(--white-muted)",
            }}>
              {s.icon} {s.label}
            </button>
          ))}
          <span style={{ marginLeft: "auto", fontFamily: "var(--font-sub)", fontSize: "0.7rem",
            color: "var(--white-muted)", letterSpacing: "1px", alignSelf: "center" }}>
            {data.total} joueurs classés
          </span>
        </div>
      )}

      {/* Monthly month label */}
      {tab === "monthly" && monthly.month && (
        <div style={{ background: "var(--black2)", padding: "0.75rem 1.5rem",
          display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--black3)" }}>
          <CalendarIcon />
          <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.8rem", color: "var(--yellow)",
            letterSpacing: "2px", textTransform: "uppercase" }}>
            {monthly.month}
          </span>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <LoadingScreen message="CHARGEMENT DU LEADERBOARD..." />
      ) : tab === "global" ? (
        <div style={{ background: "var(--black2)" }}>
          {data.players.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)",
              fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.9rem" }}>
              AUCUN JOUEUR ENCORE — SOIS LE PREMIER !
            </div>
          ) : (
            data.players.map((p, i) => (
              <PlayerRow
                key={p.steam_id}
                player={p}
                sort={activeSort}
                isMe={p.steam_id === user?.steamId}
                delay={i * 0.03}
              />
            ))
          )}
        </div>
      ) : (
        <div style={{ background: "var(--black2)" }}>
          {monthly.players.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem", color: "var(--white-muted)",
              fontFamily: "var(--font-display)", letterSpacing: "4px", fontSize: "0.9rem" }}>
              AUCUN 100% CE MOIS — À TOI DE JOUER !
            </div>
          ) : (
            monthly.players.map((p, i) => (
              <MonthlyRow
                key={p.steam_id}
                player={p}
                isMe={p.steam_id === user?.steamId}
                delay={i * 0.03}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
