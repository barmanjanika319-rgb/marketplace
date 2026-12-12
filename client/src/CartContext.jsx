import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

function loadCart() {
  try {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  function save(next) {
    setItems(next);
    try {
      localStorage.setItem("cart", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  const has = (id) => items.some((i) => i._id === id);

  const add = (product, color = "", size = "") => {
    if (has(product._id)) return;
    save([
      ...items,
      {
        _id: product._id,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl || "",
        color,
        size,
      },
    ]);
  };

  const remove = (id) => save(items.filter((i) => i._id !== id));
  const removeMany = (ids) => save(items.filter((i) => !ids.includes(i._id)));
  const clear = () => save([]);
  const total = items.reduce((sum, i) => sum + Number(i.price), 0);

  return (
    <CartContext.Provider
      value={{ items, add, remove, removeMany, clear, has, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);