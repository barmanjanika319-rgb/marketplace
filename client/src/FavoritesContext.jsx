import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { SERVER } from "./config";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!token) {
      setItems([]);
      return;
    }
    fetch(`${SERVER}/api/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]));
  }, [token]);

  const isFav = (id) => items.some((p) => p._id === id);

  async function toggle(product) {
    if (!token) return;
    const saved = isFav(product._id);

    // Update the screen first, undo if the server fails
    setItems((list) =>
      saved ? list.filter((p) => p._id !== product._id) : [product, ...list]
    );
    try {
      const res = await fetch(`${SERVER}/api/favorites/${product._id}`, {
        method: saved ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("failed");
    } catch {
      setItems((list) =>
        saved ? [product, ...list] : list.filter((p) => p._id !== product._id)
      );
    }
  }

  return (
    <FavoritesContext.Provider value={{ items, isFav, toggle }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);