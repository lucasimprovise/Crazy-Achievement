import { useAuth } from "../context/AuthContext.jsx";

export default function Nav({ activeTab, onTabChange }) {
  const { user, logout } = useAuth();
  const tabs = [
    { id: "all",         label: "BIBLIOTHÈQUE"   },
    { id: "completed",   label: "100% COMPLÉTÉS" },
    { id: "inprogress",  label: "EN COURS"       },
    { id: "suggestions", label: "⚡ IA"           },
    { id: "leaderboard", label: "🏆 CLASSEMENT"  },
  ];

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100, height: "var(--nav-h)",
      background: "#000", borderBottom: "3px solid var(--red)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 1.5rem",
    }}>
      {/* Logo */}
      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", letterSpacing: "4px",
        color: "#fff", display: "flex", alignItems: "center", gap: "10px", userSelect: "none", flexShrink: 0 }}>
        <div style={{ width: 8, height: 8, background: "var(--red)", transform: "rotate(45deg)",
          flexShrink: 0, animation: "pulse 2s infinite" }} />
        <span><span style={{ color: "var(--red)" }}>CRAZY</span> ACHIEVEMENT</span>
      </div>

      {/* Tabs */}
      {user && (
        <div style={{ display: "flex", gap: "2px", overflowX: "auto" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => onTabChange(t.id)} style={{
              fontFamily: "var(--font-sub)", fontSize: "0.72rem", letterSpacing: "1.5px",
              padding: "8px 12px", background: activeTab === t.id ? "var(--red)" : "transparent",
              border: "none", color: activeTab === t.id ? "#fff" : "var(--white-muted)",
              cursor: "pointer", textTransform: "uppercase", transition: "all .2s", whiteSpace: "nowrap",
              clipPath: activeTab === t.id ? "polygon(0 0,95% 0,100% 25%,100% 100%,5% 100%,0 75%)" : "none",
            }}>
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* User area */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        {user ? (
          <>
            {/* Avatar — click → profil */}
            <button onClick={() => onTabChange("profile")} title="Mon profil" style={{
              background: "none", border: "none", cursor: "pointer", padding: 0,
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              {user.avatar ? (
                <img src={user.avatar} alt="" style={{
                  width: 34, height: 34, border: `2px solid ${activeTab === "profile" ? "var(--red)" : "var(--black4)"}`,
                  clipPath: "polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)",
                  transition: "border-color .2s",
                }} />
              ) : (
                <div style={{ width: 34, height: 34, background: "var(--black3)",
                  border: "2px solid var(--black4)", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: "1rem" }}>👤</div>
              )}
            </button>
            {/* Settings */}
            <button onClick={() => onTabChange("settings")} title="Paramètres" style={{
              background: "none", border: "none", cursor: "pointer", padding: "4px",
              color: activeTab === "settings" ? "var(--red)" : "var(--white-muted)",
              transition: "color .2s", fontSize: "1.1rem",
            }}>⚙️</button>
            {/* Logout */}
            <button onClick={logout} style={{
              fontFamily: "var(--font-sub)", fontSize: "0.7rem", letterSpacing: "2px",
              background: "transparent", border: "1px solid var(--white-muted)",
              color: "var(--white-muted)", cursor: "pointer", padding: "5px 12px", transition: "all .2s",
            }}
            onMouseOver={e => { e.currentTarget.style.borderColor="var(--red)"; e.currentTarget.style.color="var(--red)"; }}
            onMouseOut={e => { e.currentTarget.style.borderColor="var(--white-muted)"; e.currentTarget.style.color="var(--white-muted)"; }}
            >
              DÉCO
            </button>
          </>
        ) : (
          <div style={{ fontFamily: "var(--font-sub)", fontSize: "0.7rem",
            color: "var(--white-muted)", letterSpacing: "2px" }}>
            STEAM ACHIEVEMENT TRACKER
          </div>
        )}
      </div>
    </nav>
  );
}
