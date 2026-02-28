import { useState } from "react";

const TAGS    = ["missable", "online", "speedrun", "glitché", "new game+", "multijoueur", "grind", "bugged"];
const DIFFS   = ["Très facile", "Facile", "Moyen", "Difficile", "Très difficile"];
const DIFF_COLORS = { "Très facile": "#4caf50", "Facile": "#8bc34a", "Moyen": "#f5c518", "Difficile": "#ff8c00", "Très difficile": "#ff2222" };

export default function GuideForm({ onSubmit, onCancel, submitting, error }) {
  const [link,       setLink]       = useState("");
  const [note,       setNote]       = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [tags,       setTags]       = useState([]);

  const toggleTag = (tag) =>
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const handleSubmit = () => {
    if (!link && !note) return;
    onSubmit({ link, note, difficulty, tags });
  };

  return (
    <div style={{
      background: "var(--black2)", border: "1px solid var(--red-dim)",
      borderTop: "2px solid var(--red)",
      padding: "1.25rem", display: "flex", flexDirection: "column", gap: "14px",
      animation: "fadeUp .3s ease",
    }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "0.8rem", letterSpacing: "4px",
        color: "var(--red)" }}>
        ◈ SOUMETTRE UN GUIDE
      </div>

      {error && (
        <div style={{ padding: "8px 12px", background: "rgba(204,0,0,0.1)", border: "1px solid var(--red-dim)",
          color: "var(--red)", fontFamily: "var(--font-sub)", fontSize: "0.8rem", letterSpacing: "1px" }}>
          ⚠ {error}
        </div>
      )}

      {/* Link */}
      <div>
        <label style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "3px",
          color: "var(--white-muted)", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
          Lien guide externe (YouTube, Steam, Reddit...)
        </label>
        <input value={link} onChange={e => setLink(e.target.value)}
          placeholder="https://..."
          style={{ width: "100%", padding: "10px 14px", background: "var(--black)",
            border: "1px solid var(--black4)", color: "var(--white)",
            fontFamily: "var(--font-body)", fontSize: "0.85rem", outline: "none" }}
          onFocus={e => e.target.style.borderColor = "var(--red)"}
          onBlur={e => e.target.style.borderColor = "var(--black4)"}
        />
      </div>

      {/* Note */}
      <div>
        <label style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "3px",
          color: "var(--white-muted)", textTransform: "uppercase", display: "block", marginBottom: "6px" }}>
          Conseil / note
        </label>
        <textarea value={note} onChange={e => setNote(e.target.value)}
          placeholder="Ex: Ce succès est missable au chapitre 3. Avant de parler au PNJ, sauvegardez..."
          rows={3}
          style={{ width: "100%", padding: "10px 14px", background: "var(--black)",
            border: "1px solid var(--black4)", color: "var(--white)", resize: "vertical",
            fontFamily: "var(--font-body)", fontSize: "0.85rem", outline: "none", lineHeight: 1.6 }}
          onFocus={e => e.target.style.borderColor = "var(--red)"}
          onBlur={e => e.target.style.borderColor = "var(--black4)"}
        />
      </div>

      {/* Difficulty */}
      <div>
        <label style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "3px",
          color: "var(--white-muted)", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
          Difficulté
        </label>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {DIFFS.map(d => (
            <button key={d} onClick={() => setDifficulty(difficulty === d ? "" : d)} style={{
              fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "1px",
              padding: "5px 12px", cursor: "pointer", transition: "all .15s",
              background: difficulty === d ? DIFF_COLORS[d] : "transparent",
              border: `1px solid ${difficulty === d ? DIFF_COLORS[d] : "var(--black4)"}`,
              color: difficulty === d ? "#000" : "var(--white-muted)",
            }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "3px",
          color: "var(--white-muted)", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
          Tags
        </label>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {TAGS.map(tag => (
            <button key={tag} onClick={() => toggleTag(tag)} style={{
              fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "2px",
              padding: "4px 10px", cursor: "pointer", transition: "all .15s", textTransform: "uppercase",
              background: tags.includes(tag) ? "var(--red)" : "transparent",
              border: `1px solid ${tags.includes(tag) ? "var(--red)" : "var(--black4)"}`,
              color: tags.includes(tag) ? "#fff" : "var(--white-muted)",
            }}>
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "8px" }}>
        <button onClick={handleSubmit} disabled={submitting || (!link && !note)} style={{
          flex: 1, padding: "11px", background: "var(--red)", border: "none",
          color: "#fff", fontFamily: "var(--font-display)", fontSize: "0.9rem", letterSpacing: "3px",
          cursor: "pointer", transition: "all .2s", opacity: submitting || (!link && !note) ? .5 : 1,
        }}>
          {submitting ? "ENVOI..." : "PUBLIER"}
        </button>
        <button onClick={onCancel} style={{
          padding: "11px 20px", background: "transparent", border: "1px solid var(--black4)",
          color: "var(--white-muted)", fontFamily: "var(--font-sub)", fontSize: "0.8rem",
          letterSpacing: "2px", cursor: "pointer", transition: "all .2s",
        }}
        onMouseOver={e => { e.currentTarget.style.borderColor = "var(--white-muted)"; e.currentTarget.style.color = "var(--white)"; }}
        onMouseOut={e => { e.currentTarget.style.borderColor = "var(--black4)"; e.currentTarget.style.color = "var(--white-muted)"; }}
        >
          ANNULER
        </button>
      </div>
    </div>
  );
}
