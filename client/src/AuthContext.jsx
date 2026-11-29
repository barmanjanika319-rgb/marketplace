import { createContext, useContext, useState } from "react";

const API = "http://localhost:5001/api/auth";
const AuthContext = createContext(null);

function loadSaved() {
  try {
    const saved = localStorage.getItem("auth");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSaved);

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
  const register = (name, email, password, role) =>
    send("register", { name, email, password, role });
  const logout = () => {
    localStorage.removeItem("auth");
    setAuth(null);
  };

  const value = {
    user: auth ? auth.user : null,
    token: auth ? auth.token : null,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);