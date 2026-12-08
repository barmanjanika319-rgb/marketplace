import { useEffect, useState } from "react";
import { SERVER } from "./config";
import ProductCard from "./ProductCard";

export default function RelatedProducts({ productId }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch(`${SERVER}/api/products`)
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        const current = list.find((p) => p._id === productId);
        const others = list.filter((p) => p._id !== productId && !p.sold);
        const same = current
          ? others.filter((p) => p.category === current.category)
          : [];
        const rest = others.filter((p) => !same.includes(p));
        setItems([...same, ...rest].slice(0, 4));
      })
      .catch(() => setItems([]));
  }, [productId]);

  if (items.length === 0) return null;

  return (
    <section className="related">
      <h2>You may also like</h2>
      <div className="grid four">
        {items.map((p) => (
          <ProductCard key={p._id} p={p} />
        ))}
      </div>
    </section>
  );
}