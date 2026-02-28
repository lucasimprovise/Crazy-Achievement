import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Nav             from "./components/Nav.jsx";
import LoginPage       from "./pages/LoginPage.jsx";
import DashboardPage   from "./pages/DashboardPage.jsx";
import LeaderboardPage from "./pages/LeaderboardPage.jsx";
import ProfilePage     from "./pages/ProfilePage.jsx";
import SettingsPage    from "./pages/SettingsPage.jsx";
import LoadingScreen   from "./components/LoadingScreen.jsx";

function AppInner() {
  const { user, loading } = useAuth();
  const [activeTab, setTab] = useState("all");

  // Support ?profile=STEAMID URL for direct profile links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const profileId = params.get("profile");
    if (profileId) {
      setTab(`profile_${profileId}`);
      // Clean URL
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  if (loading) return (
    <>
      <Nav activeTab={activeTab} onTabChange={setTab} />
      <LoadingScreen message="INITIALISATION..." />
    </>
  );

  // Parse profile tab
  const isPublicProfile = activeTab.startsWith("profile_");
  const profileSteamId  = isPublicProfile ? activeTab.replace("profile_", "") : user?.steamId;

  const renderContent = () => {
    if (!user)                         return <LoginPage />;
    if (activeTab === "leaderboard")   return <LeaderboardPage />;
    if (activeTab === "settings")      return <SettingsPage />;
    if (activeTab === "profile" || isPublicProfile) return (
      <ProfilePage
        steamId={profileSteamId}
        onBack={isPublicProfile ? () => setTab("all") : null}
        isOwnProfile={!isPublicProfile}
      />
    );
    return <DashboardPage activeTab={activeTab} />;
  };

  return (
    <>
      <div className="noise-overlay" />
      <Nav activeTab={activeTab} onTabChange={setTab} />
      <main style={{ maxWidth: 1400, margin: "0 auto", padding: "2px" }}>
        {renderContent()}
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
