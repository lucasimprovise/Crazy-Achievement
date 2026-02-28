import { useState } from "react";
import GuideCard from "./GuideCard.jsx";
import GuideForm from "./GuideForm.jsx";

const RARITY_COLOR = (pct) => {
  if (pct === null) return "var(--white-muted)";
  if (pct <= 5)   return "#ff2222";  // Ultra rare
  if (pct <= 15)  return "#ff8c00";  // Rare
  if (pct <= 30)  return "#f5c518";  // Peu commun
  return "var(--white-muted)";       // Commun
};

const RARITY_LABEL = (pct) => {
  if (pct === null) return "";
  if (pct <= 5)   return "ULTRA RARE";
  if (pct <= 15)  return "RARE";
  if (pct <= 30)  return "PEU COMMUN";
  return "COMMUN";
};

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const ChevronIcon = ({ open }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

export default function AchievementRow({ achievement: a, guides = [], onSubmitGuide, onVote, onDelete, submitting, guideError }) {
  const [open,       setOpen]       = useState(false);
  const [showForm,   setShowForm]   = useState(false);
  const rarityColor = RARITY_COLOR(a.rarity);
  const rarityLabel = RARITY_LABEL(a.rarity);
  const guideCount  = guides.length;

  const handleSubmit = async (data) => {
    const result = await onSubmitGuide({ achievement: a.apiName, ...data });
    if (result?.success) setShowForm(false);
  };

  return (
    <div style={{ borderBottom: "1px solid var(--black3)" }}>
      {/* Achievement header row */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          display: "flex", alignItems: "center", gap: "12px", padding: "12px 1.5rem",
          cursor: "pointer", transition: "background .15s",
          background: open ? "var(--black3)" : "transparent",
          opacity: a.achieved ? 1 : 0.65,
        }}
        onMouseOver={e => { if (!open) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
        onMouseOut={e => { if (!open) e.currentTarget.style.background = "transparent"; }}
      >
        {/* Icon */}
        <div style={{ flexShrink: 0, position: "relative" }}>
          {a.icon ? (
            <img src={a.icon} alt="" style={{ width: 40, height: 40, border: `1px solid ${a.achieved ? "var(--red-dim)" : "var(--black4)"}` }}
              onError={e => e.target.style.display = "none"} />
          ) : (
            <div style={{ width: 40, height: 40, background: "var(--black3)", border: "1px solid var(--black4)",
              display: "flex", alignItems: "center", justifyContent: "center", color: "var(--white-muted)", fontSize: "1.2rem" }}>
              🏆
            </div>
          )}
          {a.achieved && (
            <div style={{ position: "absolute", bottom: -3, right: -3, width: 14, height: 14,
              background: "var(--red)", borderRadius: "50%", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "8px", color: "#fff" }}>
              ✓
            </div>
          )}
        </div>

        {/* Name + description */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--font-sub)", fontWeight: 600, fontSize: "0.9rem",
              letterSpacing: "1px", color: a.achieved ? "var(--white)" : "var(--white-dim)" }}>
              {a.displayName}
            </span>
            {a.hidden && !a.achieved && (
              <span style={{ fontFamily: "var(--font-sub)", fontSize: "0.6rem", letterSpacing: "2px",
                padding: "1px 6px", background: "var(--black4)", color: "var(--white-muted)", border: "1px solid var(--black4)" }}>
                CACHÉ
              </span>
            )}
          </div>
          {a.description && !a.hidden && (
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", color: "var(--white-muted)",
              marginTop: "2px", lineHeight: 1.4 }}>
              {a.description}
            </div>
          )}
        </div>

        {/* Rarity */}
        {a.rarity !== null && (
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1rem", color: rarityColor }}>
              {a.rarity.toFixed(1)}%
            </div>
            <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.55rem", color: rarityColor,
              letterSpacing: "1px" }}>
              {rarityLabel}
            </div>
          </div>
        )}

        {/* Guide count */}
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: "6px",
          fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: guideCount > 0 ? "var(--red)" : "var(--white-muted)",
          letterSpacing: "1px" }}>
          {guideCount > 0 && <span>{guideCount} guide{guideCount > 1 ? "s" : ""}</span>}
          <ChevronIcon open={open} />
        </div>
      </div>

      {/* Expanded panel */}
      {open && (
        <div style={{ padding: "0 1.5rem 1rem", background: "var(--black3)" }}>
          {/* Guides list */}
          {guides.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
              {guides.map(g => (
                <GuideCard key={g.id} guide={g} onVote={onVote} onDelete={onDelete} />
              ))}
            </div>
          )}

          {/* Add guide */}
          {!showForm ? (
            <button onClick={e => { e.stopPropagation(); setShowForm(true); }} style={{
              display: "flex", alignItems: "center", gap: "8px",
              background: "transparent", border: "1px dashed var(--red-dim)",
              color: "var(--white-muted)", fontFamily: "var(--font-sub)", fontSize: "0.75rem",
              letterSpacing: "2px", padding: "8px 14px", cursor: "pointer", transition: "all .2s",
            }}
            onMouseOver={e => { e.currentTarget.style.borderColor = "var(--red)"; e.currentTarget.style.color = "var(--red)"; }}
            onMouseOut={e => { e.currentTarget.style.borderColor = "var(--red-dim)"; e.currentTarget.style.color = "var(--white-muted)"; }}
            >
              <PlusIcon /> AJOUTER UN GUIDE
            </button>
          ) : (
            <GuideForm
              onSubmit={handleSubmit}
              onCancel={() => setShowForm(false)}
              submitting={submitting}
              error={guideError}
            />
          )}
        </div>
      )}
    </div>
  );
}
