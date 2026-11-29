import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5001/api/products";
const CATEGORIES = ["Bags", "Clothes", "Shoes", "Hats", "Other"];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);

    setLoading(true);
    fetch(`${API}?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setError("");
      })
      .catch(() => setError("Could not load products. Is the server running?"))
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <div className="page">
      <h1>Fresh finds</h1>

      <div className="filters">
        <input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && !error && <p>Loading...</p>}
      {!loading && !error && products.length === 0 && <p>No products found.</p>}

      <div className="grid">
        {products.map((p) => (
          <Link to={`/product/${p._id}`} className="card" key={p._id}>
            <div className="image">
              {p.imageUrl ? <img src={p.imageUrl} alt={p.title} /> : <span>No image</span>}
            </div>
            <p className="title">{p.title}</p>
            <p className="price">${p.price}</p>
            <p className="category">{p.category}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}