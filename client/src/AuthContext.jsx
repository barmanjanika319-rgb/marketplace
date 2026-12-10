import { createContext, useContext, useState } from "react";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5001"}/api/auth`;
const AuthContext = createContext(null);

function loadSaved() {
  try {
    const saved = localStorage.getItem("auth");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function loadMode() {
  try {
    return localStorage.getItem("mode") === "selling" ? "selling" : "buying";
  } catch {
    return "buying";
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSaved);
  const [mode, setMode] = useState(loadMode);

  async function send(path, body) {
    const res = await fetch(`${API}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    localStorage.setItem("auth", JSON.stringify(data));
    setAuth(data);
  }

  const login = (email, password) => send("login", { email, password });
  const register = (name, email, password) =>
    send("register", { name, email, password });

  const logout = () => {
    localStorage.removeItem("auth");
    localStorage.removeItem("mode");
    setAuth(null);
    setMode("buying");
  };

  const toggleMode = () => {
    const next = mode === "selling" ? "buying" : "selling";
    localStorage.setItem("mode", next);
    setMode(next);
  };

  const value = {
    user: auth ? auth.user : null,
    token: auth ? auth.token : null,
    mode,
    login,
    register,
    logout,
    toggleMode,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);