import { useAuth } from "../context/AuthContext.jsx";

const TAG_COLORS = {
  "missable":     { bg: "rgba(255,74,74,0.12)",  color: "#ff4a4a",  border: "rgba(255,74,74,0.3)"  },
  "online":       { bg: "rgba(74,158,255,0.12)", color: "#4a9eff",  border: "rgba(74,158,255,0.3)" },
  "speedrun":     { bg: "rgba(245,197,24,0.12)", color: "#f5c518",  border: "rgba(245,197,24,0.3)" },
  "glitché":      { bg: "rgba(160,74,255,0.12)", color: "#a04aff",  border: "rgba(160,74,255,0.3)" },
  "new game+":    { bg: "rgba(0,201,167,0.12)",  color: "#00c9a7",  border: "rgba(0,201,167,0.3)"  },
  "multijoueur":  { bg: "rgba(74,158,255,0.12)", color: "#4a9eff",  border: "rgba(74,158,255,0.3)" },
  "grind":        { bg: "rgba(255,140,0,0.12)",  color: "#ff8c00",  border: "rgba(255,140,0,0.3)"  },
  "bugged":       { bg: "rgba(255,74,74,0.12)",  color: "#ff4a4a",  border: "rgba(255,74,74,0.3)"  },
};

const DIFF_COLORS = {
  "Très facile": "#4caf50", "Facile": "#8bc34a",
  "Moyen": "#f5c518", "Difficile": "#ff8c00", "Très difficile": "#ff2222",
};

const UpIcon   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l8 8H4z"/></svg>;
const DownIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20l-8-8h16z"/></svg>;
const LinkIcon = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;
const TrashIcon = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;

export default function GuideCard({ guide, onVote, onDelete }) {
  const { user } = useAuth();
  const isOwner  = user?.steamId === guide.steam_id;
  const diffColor = DIFF_COLORS[guide.difficulty] || "var(--white-muted)";

  return (
    <div style={{
      background: "var(--black3)", border: "1px solid var(--black4)",
      borderLeft: "2px solid var(--red-dim)",
      padding: "1rem", display: "flex", flexDirection: "column", gap: "10px",
      animation: "fadeUp .3s ease both",
      transition: "border-color .2s",
    }}
    onMouseOver={e => e.currentTarget.style.borderLeftColor = "var(--red)"}
    onMouseOut={e => e.currentTarget.style.borderLeftColor = "var(--red-dim)"}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
          <span style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.85rem",
            color: "var(--white)", letterSpacing: "1px" }}>
            {guide.author_name}
          </span>
          <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", color: "var(--white-muted)",
            letterSpacing: "1px" }}>
            {new Date(guide.created_at).toLocaleDateString("fr-FR")}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {guide.difficulty && (
            <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "2px",
              padding: "2px 8px", border: `1px solid ${diffColor}`, color: diffColor,
              textTransform: "uppercase" }}>
              {guide.difficulty}
            </span>
          )}
          {isOwner && (
            <button onClick={() => onDelete(guide.id)} title="Supprimer" style={{
              background: "none", border: "none", color: "var(--white-muted)", cursor: "pointer",
              padding: "4px", transition: "color .2s",
            }}
            onMouseOver={e => e.currentTarget.style.color = "var(--red)"}
            onMouseOut={e => e.currentTarget.style.color = "var(--white-muted)"}
            >
              <TrashIcon />
            </button>
          )}
        </div>
      </div>

      {/* Link */}
      {guide.link && (
        <a href={guide.link} target="_blank" rel="noopener noreferrer" style={{
          display: "inline-flex", alignItems: "center", gap: "6px",
          fontFamily: "var(--font-sub)", fontSize: "0.8rem", color: "var(--red-bright)",
          textDecoration: "none", letterSpacing: "1px",
          transition: "opacity .2s",
        }}
        onMouseOver={e => e.currentTarget.style.opacity = ".7"}
        onMouseOut={e => e.currentTarget.style.opacity = "1"}
        >
          <LinkIcon /> {guide.link.length > 50 ? guide.link.slice(0, 50) + "..." : guide.link}
        </a>
      )}

      {/* Note */}
      {guide.note && (
        <p style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", color: "var(--white-dim)",
          lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
          {guide.note}
        </p>
      )}

      {/* Tags */}
      {guide.tags?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
          {guide.tags.map((tag, i) => {
            const c = TAG_COLORS[tag] || { bg: "var(--black4)", color: "var(--white-muted)", border: "var(--black4)" };
            return (
              <span key={i} style={{ fontFamily: "var(--font-sub)", fontSize: "0.6rem", letterSpacing: "2px",
                padding: "2px 7px", background: c.bg, color: c.color, border: `1px solid ${c.border}`,
                textTransform: "uppercase" }}>
                {tag}
              </span>
            );
          })}
        </div>
      )}

      {/* Vote */}
      {!isOwner && (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
          <button onClick={() => onVote(guide.id, 1)} style={{
            background: guide.user_vote === 1 ? "var(--red)" : "var(--black4)",
            border: `1px solid ${guide.user_vote === 1 ? "var(--red)" : "var(--black4)"}`,
            color: "#fff", cursor: "pointer", padding: "4px 8px", display: "flex", alignItems: "center",
            gap: "4px", fontFamily: "var(--font-sub)", fontSize: "0.7rem", transition: "all .2s",
          }}>
            <UpIcon /> Utile
          </button>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1rem",
            color: guide.votes > 0 ? "var(--red)" : guide.votes < 0 ? "var(--white-muted)" : "var(--white-muted)" }}>
            {guide.votes > 0 ? `+${guide.votes}` : guide.votes}
          </span>
          <button onClick={() => onVote(guide.id, -1)} style={{
            background: guide.user_vote === -1 ? "var(--black4)" : "transparent",
            border: "1px solid var(--black4)",
            color: "var(--white-muted)", cursor: "pointer", padding: "4px 8px", display: "flex",
            alignItems: "center", gap: "4px", fontFamily: "var(--font-sub)", fontSize: "0.7rem",
            transition: "all .2s",
          }}>
            <DownIcon /> Inutile
          </button>
        </div>
      )}
    </div>
  );
}
