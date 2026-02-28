import { useAuth } from "../context/AuthContext.jsx";

const styles = {
  nav: {
    position: "sticky", top: 0, zIndex: 100, height: "var(--nav-h)",
    background: "#000",
    borderBottom: "3px solid var(--red)",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 2rem",
    clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
  },
  logo: {
    fontFamily: "var(--font-display)", fontSize: "2rem", letterSpacing: "6px",
    color: "#fff", display: "flex", alignItems: "center", gap: "10px",
    userSelect: "none",
  },
  logoDot: {
    width: 10, height: 10, background: "var(--red)",
    transform: "rotate(45deg)", flexShrink: 0,
    animation: "pulse 2s infinite",
  },
  logoCrazy: { color: "var(--red)" },
  meta: {
    fontFamily: "var(--font-sub)", fontSize: "0.75rem", color: "var(--white-muted)",
    letterSpacing: "3px", textTransform: "uppercase",
  },
  right: { display: "flex", alignItems: "center", gap: "1rem" },
  profile: {
    display: "flex", alignItems: "center", gap: "10px",
    fontFamily: "var(--font-sub)", fontSize: "0.9rem", letterSpacing: "1px",
  },
  avatar: {
    width: 36, height: 36,
    border: "2px solid var(--red)",
    clipPath: "polygon(10% 0%,90% 0%,100% 10%,100% 90%,90% 100%,10% 100%,0% 90%,0% 10%)",
  },
  logoutBtn: {
    fontFamily: "var(--font-sub)", fontSize: "0.75rem", letterSpacing: "2px",
    background: "transparent", border: "1px solid var(--white-muted)",
    color: "var(--white-muted)", cursor: "pointer", padding: "6px 14px",
    textTransform: "uppercase", transition: "all .2s",
  },
};

export default function Nav({ activeTab, onTabChange }) {
  const { user, logout } = useAuth();
  const tabs = [
    { id: "all",         label: "Bibliothèque" },
    { id: "completed",   label: "100% Complétés" },
    { id: "inprogress",  label: "En cours" },
    { id: "suggestions", label: "⚡ Suggestions IA" },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <div style={styles.logoDot} />
        <span><span style={styles.logoCrazy}>CRAZY</span> ACHIEVEMENT</span>
      </div>

      {user && (
        <div style={{ display: "flex", gap: "0.25rem" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => onTabChange(t.id)} style={{
              fontFamily: "var(--font-sub)", fontSize: "0.8rem", letterSpacing: "2px",
              padding: "8px 16px", background: activeTab === t.id ? "var(--red)" : "transparent",
              border: "none", color: activeTab === t.id ? "#fff" : "var(--white-muted)",
              cursor: "pointer", textTransform: "uppercase", transition: "all .2s",
              clipPath: activeTab === t.id ? "polygon(0 0,95% 0,100% 25%,100% 100%,5% 100%,0 75%)" : "none",
            }}>
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div style={styles.right}>
        {user ? (
          <div style={styles.profile}>
            {user.avatar && <img src={user.avatar} alt="" style={styles.avatar} />}
            <span style={{ fontFamily: "var(--font-sub)", letterSpacing: "1px" }}>{user.personaname}</span>
            <button style={styles.logoutBtn}
              onMouseOver={e => { e.currentTarget.style.borderColor = "var(--red)"; e.currentTarget.style.color = "var(--red)"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = "var(--white-muted)"; e.currentTarget.style.color = "var(--white-muted)"; }}
              onClick={logout}>
              DÉCO
            </button>
          </div>
        ) : (
          <div style={styles.meta}>STEAM ACHIEVEMENT TRACKER</div>
        )}
      </div>
    </nav>
  );
}
