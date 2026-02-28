const DIFFICULTY_COLOR = {
  "Facile":         { color: "#4caf50", bg: "rgba(76,175,80,0.1)"   },
  "Moyen":          { color: "var(--yellow)", bg: "rgba(245,197,24,0.1)" },
  "Difficile":      { color: "var(--red)",    bg: "var(--red-glow)"   },
  "Très difficile": { color: "#ff0000",        bg: "rgba(255,0,0,0.15)"  },
};

export default function SuggestionCard({ suggestion: s, rank, delay = 0 }) {
  const diff   = DIFFICULTY_COLOR[s.difficulty] || { color: "var(--white-dim)", bg: "transparent" };
  const scoreW = `${s.score || 0}%`;

  return (
    <div style={{
      background: "var(--black2)",
      borderLeft: "3px solid var(--red)",
      padding: "1.25rem",
      position: "relative", overflow: "hidden",
      animation: `slideIn .35s ease ${delay}s both`,
      transition: "all .2s",
    }}
    onMouseOver={e => { e.currentTarget.style.background = "var(--black3)"; e.currentTarget.style.boxShadow = "4px 0 20px var(--red-glow)"; }}
    onMouseOut={e => { e.currentTarget.style.background = "var(--black2)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      {/* Rank */}
      <div style={{ position: "absolute", top: "1rem", right: "1rem", fontFamily: "var(--font-display)",
        fontSize: "2.5rem", color: "var(--red)", opacity: 0.12, lineHeight: 1, userSelect: "none" }}>
        {String(rank).padStart(2, "0")}
      </div>

      {/* Score bar */}
      <div style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
          <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)", letterSpacing: "2px" }}>
            SCORE DE CORRESPONDANCE
          </span>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", color: "var(--red)" }}>
            {s.score}/100
          </span>
        </div>
        <div style={{ background: "var(--black)", height: "2px" }}>
          <div style={{ width: scoreW, height: "100%", background: "var(--red)", animation: "fillBar .8s ease both",
            boxShadow: "0 0 6px var(--red)" }} />
        </div>
      </div>

      <div style={{ fontFamily: "var(--font-sub)", fontWeight: 700, fontSize: "1.15rem", letterSpacing: "2px",
        color: "var(--white)", marginBottom: "8px", paddingRight: "2rem" }}>
        {s.name}
      </div>

      <p style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", color: "var(--white-dim)",
        lineHeight: 1.6, marginBottom: "12px" }}>
        {s.why}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
        {/* Difficulty badge */}
        <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "2px",
          padding: "3px 10px", background: diff.bg, color: diff.color, border: `1px solid ${diff.color}`,
          textTransform: "uppercase" }}>
          ⚡ {s.difficulty}
        </span>
        {/* Hours */}
        {s.estimatedHours > 0 && (
          <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "2px",
            padding: "3px 10px", background: "var(--black3)", color: "var(--white-muted)",
            border: "1px solid var(--black4)", textTransform: "uppercase" }}>
            ~{s.estimatedHours}H
          </span>
        )}
        {/* Genre tags */}
        {s.tags?.map((t, i) => (
          <span key={i} style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "1px",
            padding: "3px 10px", background: "var(--black3)", color: "var(--white-muted)",
            border: "1px solid var(--black4)", textTransform: "uppercase" }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
