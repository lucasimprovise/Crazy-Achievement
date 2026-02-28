const TrophyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 15c-4.411 0-8-3.589-8-8V4h16v3c0 4.411-3.589 8-8 8zM5 4v3c0 3.309 2.691 6 6 6s6-2.691 6-6V4H5zm14-2H5C4.447 2 4 2.447 4 3v1h16V3c0-.553-.447-1-1-1zM12 17c-1.103 0-2 .897-2 2v3h4v-3c0-1.103-.897-2-2-2z"/>
    <path d="M8 22h8v-2H8v2zm10-12.973A4.993 4.993 0 0 0 21 4V2h-3v2c0 1.654-.807 3.118-2 4.027v.954A6.98 6.98 0 0 1 19 9.027zM5 4H2v2a4.993 4.993 0 0 0 3 4.573v-.954A4.994 4.994 0 0 1 3 6V4h2z"/>
  </svg>
);

export default function CompletedCard({ game, index }) {
  return (
    <div style={{
      background: "var(--black2)",
      border: "1px solid var(--red-dim)",
      borderTop: "3px solid var(--red)",
      position: "relative", overflow: "hidden",
      animation: `popIn .4s ease ${index * 0.05}s both`,
      transition: "all .2s",
      cursor: "default",
    }}
    onMouseOver={e => {
      e.currentTarget.style.borderColor = "var(--red)";
      e.currentTarget.style.boxShadow = "0 0 24px var(--red-glow)";
      e.currentTarget.style.transform = "translateY(-3px)";
    }}
    onMouseOut={e => {
      e.currentTarget.style.borderColor = "var(--red-dim)";
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.transform = "translateY(0)";
    }}
    >
      {/* Top-right diagonal badge */}
      <div style={{
        position: "absolute", top: 0, right: 0,
        background: "var(--red)", color: "#fff",
        fontFamily: "var(--font-display)", fontSize: "0.65rem", letterSpacing: "2px",
        padding: "3px 8px",
        clipPath: "polygon(15% 0%,100% 0%,100% 100%,0% 100%)",
      }}>
        100%
      </div>

      <img src={game.img} alt={game.name} style={{
        width: "100%", height: 100, objectFit: "cover", display: "block",
        borderBottom: "1px solid var(--red-dim)",
      }} onError={e => { e.target.style.display = "none"; }} />

      <div style={{ padding: "1rem" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <div style={{ color: "var(--red)", marginTop: "2px", flexShrink: 0 }}>
            <TrophyIcon />
          </div>
          <div style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.95rem",
            letterSpacing: "1px", lineHeight: 1.3, color: "var(--white)" }}>
            {game.name}
          </div>
        </div>
        <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)",
          letterSpacing: "2px", marginTop: "6px" }}>
          {game.total} SUCCÈS · COMPLÉTÉ
        </div>
      </div>
    </div>
  );
}
