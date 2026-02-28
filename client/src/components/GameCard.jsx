import { getPct, getTier } from "../utils/helpers.js";

const TIER_CONFIG = {
  perfect: { bar: "var(--red)", badge: { bg: "var(--red)", color: "#fff" },        label: "PARFAIT" },
  high:    { bar: "var(--yellow)", badge: { bg: "var(--yellow)", color: "#000" }, label: "HAUT"    },
  mid:     { bar: "var(--white-dim)", badge: { bg: "var(--black4)", color: "var(--white-dim)", border: "1px solid var(--white-muted)" }, label: "MOYEN" },
  low:     { bar: "var(--white-muted)", badge: { bg: "var(--black4)", color: "var(--white-muted)", border: "1px solid var(--black4)" }, label: "BAS" },
};

export default function GameCard({ game, index }) {
  const pct    = getPct(game.achieved, game.total);
  const tier   = getTier(pct);
  const config = TIER_CONFIG[tier];
  const delay  = `${(index % 12) * 0.04}s`;

  return (
    <div style={{
      background: "var(--black2)",
      borderLeft: tier === "perfect" ? "3px solid var(--red)" : "3px solid transparent",
      padding: "1rem",
      display: "flex", flexDirection: "column", gap: "10px",
      animation: `fadeUp .35s ease ${delay} both`,
      transition: "background .2s",
      position: "relative", overflow: "hidden",
    }}
    onMouseOver={e => e.currentTarget.style.background = "var(--black3)"}
    onMouseOut={e => e.currentTarget.style.background = "var(--black2)"}
    >
      {/* Perfect shine */}
      {tier === "perfect" && (
        <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "40%",
          background: "linear-gradient(90deg, transparent, rgba(204,0,0,0.06))", pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
        <img src={game.img} alt="" style={{ width: 72, height: 40, objectFit: "cover", flexShrink: 0,
          border: `1px solid ${tier === "perfect" ? "var(--red-dim)" : "var(--black4)"}` }}
          onError={e => e.target.style.display = "none"} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.95rem",
            letterSpacing: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            color: tier === "perfect" ? "var(--white)" : "var(--white-dim)" }}>
            {game.name}
          </div>
          <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)",
            letterSpacing: "1px", marginTop: "3px" }}>
            {game.achieved ?? "?"}/{game.total ?? "?"} SUCCÈS
          </div>
        </div>

        <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", letterSpacing: "2px",
          padding: "3px 8px", flexShrink: 0, ...config.badge }}>
          {config.label}
        </div>
      </div>

      {/* Progress bar */}
      {game.total > 0 && (
        <div>
          <div style={{ background: "var(--black)", height: 3, position: "relative" }}>
            <div style={{
              height: "100%", width: `${pct}%`, background: config.bar,
              animation: "fillBar .6s ease both",
              boxShadow: tier === "perfect" ? `0 0 8px ${config.bar}` : "none",
            }} />
          </div>
          <div style={{ textAlign: "right", fontFamily: "var(--font-display)", fontSize: "1rem",
            color: tier === "perfect" ? "var(--red)" : config.bar, marginTop: "4px",
            textShadow: tier === "perfect" ? "0 0 12px var(--red-glow)" : "none" }}>
            {pct}%
          </div>
        </div>
      )}
    </div>
  );
}
