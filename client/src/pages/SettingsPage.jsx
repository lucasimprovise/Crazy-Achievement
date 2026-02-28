import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function SettingsPage() {
  const { user, getAuthHeaders } = useAuth();
  const [webhook,  setWebhook]  = useState("");
  const [saving,   setSaving]   = useState(false);
  const [message,  setMessage]  = useState(null);
  const [testing,  setTesting]  = useState(false);

  useEffect(() => {
    // Load current webhook
    fetch("/api/leaderboard/me", { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(d => { if (d.player?.discord_webhook) setWebhook(d.player.discord_webhook); })
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/leaderboard/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify({ discord_webhook: webhook }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage({ type: "success", text: "Paramètres sauvegardés !" });
    } catch (e) { setMessage({ type: "error", text: e.message }); }
    setSaving(false);
  };

  const testWebhook = async () => {
    if (!webhook) return;
    setTesting(true);
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: `🎭 Test de notification **Crazy Achievement** — Webhook configuré avec succès pour **${user?.personaname}** !` }),
      });
      setMessage({ type: "success", text: "Message de test envoyé sur Discord !" });
    } catch { setMessage({ type: "error", text: "Impossible d'envoyer le message. Vérifie l'URL." }); }
    setTesting(false);
  };

  return (
    <div style={{ animation: "fadeIn .3s ease", maxWidth: 600, margin: "0 auto", padding: "2rem 1.5rem" }}>

      <div style={{ fontFamily: "var(--font-display)", fontSize: "0.7rem", color: "var(--red)",
        letterSpacing: "4px", marginBottom: "4px" }}>◈ PARAMÈTRES</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", letterSpacing: "3px",
        color: "var(--white)", marginBottom: "2rem" }}>MON COMPTE</h1>

      {/* Discord Webhook */}
      <div style={{ background: "var(--black2)", border: "1px solid var(--black4)",
        borderTop: "2px solid var(--red)", padding: "1.5rem", marginBottom: "1rem" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", letterSpacing: "3px",
          color: "var(--white)", marginBottom: "6px" }}>
          🔔 NOTIFICATIONS DISCORD
        </div>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", color: "var(--white-muted)",
          lineHeight: 1.6, marginBottom: "1.25rem" }}>
          Reçois une notification Discord automatique quand tu complètes un jeu à 100% ou débloque un nouveau badge.
          <br />
          <a href="https://support.discord.com/hc/fr/articles/228383668" target="_blank" rel="noopener noreferrer"
            style={{ color: "var(--red)", fontSize: "0.8rem" }}>
            Comment créer un webhook Discord →
          </a>
        </p>

        <label style={{ fontFamily: "var(--font-sub)", fontSize: "0.65rem", letterSpacing: "3px",
          color: "var(--white-muted)", display: "block", marginBottom: "8px" }}>
          URL DU WEBHOOK
        </label>
        <input
          value={webhook}
          onChange={e => setWebhook(e.target.value)}
          placeholder="https://discord.com/api/webhooks/..."
          style={{ width: "100%", padding: "10px 14px", background: "var(--black)",
            border: "1px solid var(--black4)", color: "var(--white)",
            fontFamily: "var(--font-body)", fontSize: "0.85rem", outline: "none",
            marginBottom: "10px" }}
          onFocus={e => e.target.style.borderColor = "var(--red)"}
          onBlur={e => e.target.style.borderColor = "var(--black4)"}
        />

        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={save} disabled={saving} style={{
            flex: 1, padding: "10px", background: "var(--red)", border: "none",
            color: "#fff", fontFamily: "var(--font-display)", fontSize: "0.85rem",
            letterSpacing: "3px", cursor: "pointer", opacity: saving ? .5 : 1,
          }}>
            {saving ? "SAUVEGARDE..." : "SAUVEGARDER"}
          </button>
          {webhook && (
            <button onClick={testWebhook} disabled={testing} style={{
              padding: "10px 16px", background: "transparent",
              border: "1px solid var(--black4)", color: "var(--white-muted)",
              fontFamily: "var(--font-sub)", fontSize: "0.75rem", letterSpacing: "2px",
              cursor: "pointer", transition: "all .2s", opacity: testing ? .5 : 1,
            }}
            onMouseOver={e => { e.currentTarget.style.borderColor="var(--red)"; e.currentTarget.style.color="var(--red)"; }}
            onMouseOut={e => { e.currentTarget.style.borderColor="var(--black4)"; e.currentTarget.style.color="var(--white-muted)"; }}
            >
              {testing ? "ENVOI..." : "TESTER"}
            </button>
          )}
        </div>
      </div>

      {/* Message */}
      {message && (
        <div style={{
          padding: "10px 14px", fontFamily: "var(--font-sub)", fontSize: "0.8rem", letterSpacing: "1px",
          background: message.type === "success" ? "rgba(76,175,80,0.1)" : "rgba(204,0,0,0.1)",
          border: `1px solid ${message.type === "success" ? "#4caf50" : "var(--red-dim)"}`,
          color: message.type === "success" ? "#4caf50" : "var(--red)",
        }}>
          {message.type === "success" ? "✓" : "⚠"} {message.text}
        </div>
      )}

      {/* Profile link */}
      <div style={{ background: "var(--black2)", border: "1px solid var(--black4)",
        borderTop: "2px solid var(--yellow)", padding: "1.5rem", marginTop: "1rem" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", letterSpacing: "3px",
          color: "var(--white)", marginBottom: "8px" }}>
          🔗 TON PROFIL PUBLIC
        </div>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", color: "var(--white-muted)",
          lineHeight: 1.6, marginBottom: "12px" }}>
          Partage cette URL pour que n'importe qui puisse voir tes stats, badges et progression.
        </p>
        <div style={{ background: "var(--black)", border: "1px solid var(--black4)",
          padding: "10px 14px", fontFamily: "var(--font-body)", fontSize: "0.8rem",
          color: "var(--white-dim)", wordBreak: "break-all" }}>
          {window.location.origin}/?profile={user?.steamId}
        </div>
      </div>
    </div>
  );
}
