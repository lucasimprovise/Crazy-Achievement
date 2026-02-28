import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(() => localStorage.getItem("ca_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check URL for token from Steam OAuth redirect
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const authError = params.get("auth_error");

    if (urlToken) {
      localStorage.setItem("ca_token", urlToken);
      setToken(urlToken);
      window.history.replaceState({}, "", "/");
    } else if (authError) {
      console.error("Auth error:", authError);
      window.history.replaceState({}, "", "/");
      setLoading(false);
      return;
    }

    const t = urlToken || token;
    if (!t) { setLoading(false); return; }

    fetch("/auth/me", { headers: { Authorization: `Bearer ${t}` } })
      .then(r => r.json())
      .then(data => { if (data.user) setUser(data.user); else logout(); })
      .catch(logout)
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    localStorage.removeItem("ca_token");
    setToken(null);
    setUser(null);
  };

  const getAuthHeaders = () => ({ Authorization: `Bearer ${token || localStorage.getItem("ca_token")}` });

  return (
    <AuthContext.Provider value={{ user, token, loading, logout, getAuthHeaders }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
