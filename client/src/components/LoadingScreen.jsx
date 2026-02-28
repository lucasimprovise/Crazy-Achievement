export default function LoadingScreen({ message = "CHARGEMENT...", progress = null }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      minHeight: "60vh", gap: "2rem", animation: "fadeIn .3s ease",
    }}>
      <div style={{ position: "relative", width: 80, height: 80 }}>
        <div style={{
          position: "absolute", inset: 0,
          border: "3px solid var(--black3)",
          borderTop: "3px solid var(--red)",
          borderRadius: "50%",
          animation: "spin .8s linear infinite",
        }} />
        <div style={{
          position: "absolute", inset: 12,
          border: "2px solid var(--black3)",
          borderBottom: "2px solid var(--red)",
          borderRadius: "50%",
          animation: "spin .6s linear infinite reverse",
        }} />
        {/* Diamond center — fixed duplicate transform key */}
        <div style={{
          position: "absolute",
          top: "50%", left: "50%",
          width: 10, height: 10,
          background: "var(--red)",
          transform: "translate(-50%, -50%) rotate(45deg)",
        }} />
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{
          fontFamily: "var(--font-display)", fontSize: "1.2rem",
          letterSpacing: "6px", color: "var(--white-dim)", marginBottom: "8px",
        }}>
          {message}
        </div>
        {progress !== null && (
          <div>
            <div style={{ width: 240, height: 2, background: "var(--black3)", margin: "0 auto 8px" }}>
              <div style={{
                width: `${progress}%`, height: "100%", background: "var(--red)",
                transition: "width .3s ease", boxShadow: "0 0 8px var(--red)",
              }} />
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--red)" }}>
              {progress}%
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
