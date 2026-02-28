import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Nav            from "./components/Nav.jsx";
import LoginPage      from "./pages/LoginPage.jsx";
import DashboardPage  from "./pages/DashboardPage.jsx";
import LeaderboardPage from "./pages/LeaderboardPage.jsx";
import LoadingScreen  from "./components/LoadingScreen.jsx";

function AppInner() {
  const { user, loading }   = useAuth();
  const [activeTab, setTab] = useState("all");

  if (loading) return (
    <>
      <Nav activeTab={activeTab} onTabChange={setTab} />
      <LoadingScreen message="INITIALISATION..." />
    </>
  );

  return (
    <>
      <div className="noise-overlay" />
      <Nav activeTab={activeTab} onTabChange={setTab} />
      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "2px" }}>
        {!user ? (
          <LoginPage />
        ) : activeTab === "leaderboard" ? (
          <LeaderboardPage />
        ) : (
          <DashboardPage activeTab={activeTab} />
        )}
      </main>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
