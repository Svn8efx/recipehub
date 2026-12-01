import { createContext, useEffect, useState } from "react";
import { api } from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check a saved token

  // On page load, if a token is saved, ask the backend who it belongs to
  useEffect(() => {
    if (!localStorage.getItem("token") && !localStorage.getItem("refreshToken")) {
      setLoading(false);
      return;
    }
    api("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
      })
      .finally(() => setLoading(false));
  }, []);

  // If the refresh token stops working, api.js sends this event and we log the user out
  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("session-expired", handleExpired);
    return () => window.removeEventListener("session-expired", handleExpired);
  }, []);

  const saveLogin = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("refreshToken", data.refreshToken);
    setUser(data.user);
  };

  const login = async (email, password) => {
    saveLogin(await api("/auth/login", { method: "POST", body: { email, password } }));
  };

  const register = async (name, email, password) => {
    saveLogin(await api("/auth/register", { method: "POST", body: { name, email, password } }));
  };

  const logout = () => {
    // Tell the server to forget the refresh token (we do not wait for the answer)
    const refreshToken = localStorage.getItem("refreshToken");
    if (refreshToken) api("/auth/logout", { method: "POST", body: { refreshToken } }).catch(() => {});
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
