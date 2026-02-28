const SteamIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.29-1.552 3.297-1.23 3.297-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.807 5.625-5.479 5.92.43.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .322.216.694.825.576C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12"/>
  </svg>
);

const DiamondIcon = () => (
  <div style={{ width: 8, height: 8, background: "var(--red)", transform: "rotate(45deg)", flexShrink: 0 }} />
);

export default function LoginPage() {
  const handleSteamLogin = () => {
    window.location.href = "/auth/steam";
  };

  return (
    <div style={{ minHeight: "calc(100vh - var(--nav-h))", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", position: "relative", overflow: "hidden" }}>

      {/* BG geometric decorations */}
      <div style={{ position: "absolute", top: "10%", left: "-80px", width: 300, height: 300,
        border: "1px solid rgba(204,0,0,0.08)", transform: "rotate(45deg)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "10%", right: "-100px", width: 400, height: 400,
        border: "1px solid rgba(204,0,0,0.05)", transform: "rotate(30deg)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        width: 600, height: 600, border: "1px solid rgba(204,0,0,0.04)", borderRadius: "50%", pointerEvents: "none" }} />

      {/* Login card */}
      <div style={{
        width: "100%", maxWidth: 500,
        background: "var(--black2)",
        borderTop: "4px solid var(--red)",
        clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%)",
        padding: "3rem",
        position: "relative",
        animation: "fadeUp .5s ease",
      }}>
        {/* Corner accent */}
        <div style={{ position: "absolute", bottom: 0, right: 0, width: 24, height: 24,
          borderTop: "24px solid var(--red)", borderLeft: "24px solid transparent" }} />

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", marginBottom: "1rem" }}>
            <DiamondIcon />
            <div style={{ fontFamily: "var(--font-display)", fontSize: "0.8rem", color: "var(--red)",
              letterSpacing: "6px", textTransform: "uppercase" }}>
              Phantom Hunter System
            </div>
            <DiamondIcon />
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "3.5rem", letterSpacing: "4px",
            lineHeight: 1, color: "var(--white)" }}>
            CRAZY<br />
            <span style={{ color: "var(--red)", WebkitTextStroke: "1px var(--red)", WebkitTextFillColor: "transparent",
              fontStyle: "italic" }}>
              ACHIEVEMENT
            </span>
          </h1>

          <p style={{ fontFamily: "var(--font-sub)", fontSize: "0.9rem", color: "var(--white-dim)",
            letterSpacing: "1px", marginTop: "1rem", lineHeight: 1.6 }}>
            Suis tes succès Steam.<br />
            Chasse le 100%. Bats les records.
          </p>
        </div>

        {/* Feature list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "2.5rem" }}>
          {[
            "Analyse complète de ta bibliothèque Steam",
            "Suivi en temps réel de tes succès",
            "Suggestions IA basées sur tes 100%",
          ].map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px",
              fontFamily: "var(--font-sub)", fontSize: "0.85rem", color: "var(--white-dim)",
              letterSpacing: "1px", animation: `slideIn .4s ease ${.1 + i * .08}s both` }}>
              <div style={{ width: 6, height: 6, background: "var(--red)", transform: "rotate(45deg)", flexShrink: 0 }} />
              {f}
            </div>
          ))}
        </div>

        {/* Steam login button */}
        <button onClick={handleSteamLogin} style={{
          width: "100%", padding: "16px 24px",
          background: "var(--red)", color: "#fff",
          fontFamily: "var(--font-display)", fontSize: "1.1rem", letterSpacing: "4px",
          border: "none", cursor: "pointer",
          clipPath: "polygon(0 0, 95% 0, 100% 20%, 100% 100%, 5% 100%, 0 80%)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
          transition: "all .2s",
        }}
        onMouseOver={e => { e.currentTarget.style.background = "var(--red-bright)"; e.currentTarget.style.boxShadow = "0 8px 32px var(--red-glow)"; }}
        onMouseOut={e => { e.currentTarget.style.background = "var(--red)"; e.currentTarget.style.boxShadow = "none"; }}
        >
          <SteamIcon />
          SE CONNECTER AVEC STEAM
        </button>

        <p style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem", color: "var(--white-muted)",
          textAlign: "center", marginTop: "1.25rem", letterSpacing: "1px", lineHeight: 1.6 }}>
          Connexion sécurisée via Steam OpenID.<br />
          Aucun mot de passe stocké. Profil Steam doit être public.
        </p>
      </div>
    </div>
  );
}
