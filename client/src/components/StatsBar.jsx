import { fmt } from "../utils/helpers.js";

const Cell = ({ label, value, sub, accent }) => (
  <div style={{
    background: "var(--black2)", padding: "1.5rem 2rem",
    borderTop: `3px solid ${accent || "var(--red)"}`,
    display: "flex", flexDirection: "column", gap: "6px",
    animation: "fadeUp .4s ease both",
  }}>
    <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)", letterSpacing: "3px", textTransform: "uppercase" }}>
      {label}
    </div>
    <div style={{ fontFamily: "var(--font-display)", fontSize: "2.4rem", color: accent || "var(--white)", lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.75rem", color: "var(--white-muted)", letterSpacing: "1px" }}>
      {sub}
    </div>
  </div>
);

export default function StatsBar({ games }) {
  const withAchievs   = games.filter(g => g.total > 0);
  const completed     = withAchievs.filter(g => g.achieved === g.total);
  const inProgress    = withAchievs.filter(g => g.achieved > 0 && g.achieved < g.total);
  const totalAchievs  = games.reduce((s, g) => s + (g.achieved || 0), 0);
  const rate          = withAchievs.length ? Math.round((completed.length / withAchievs.length) * 100) : 0;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "2px", marginBottom: "3px" }}>
      <Cell label="Jeux 100%"       value={completed.length}          sub="jeux parfaitement complétés"   accent="var(--red)" />
      <Cell label="En progression"  value={inProgress.length}         sub="jeux commencés"                accent="var(--yellow)" />
      <Cell label="Total succès"    value={fmt(totalAchievs)}         sub="débloqués sur tous tes jeux"   accent="var(--white-dim)" />
      <Cell label="Taux complétion" value={`${rate}%`}                sub="des jeux avec des succès"      accent="var(--red)" />
    </div>
  );
}
