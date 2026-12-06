import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { imgSrc } from "../config";
import Reveal from "../Reveal";

const API = "http://localhost:5001/api/products";

const CATEGORIES = [
  { name: "Bags", icon: "👜" },
  { name: "Clothes", icon: "👕" },
  { name: "Shoes", icon: "👟" },
  { name: "Hats", icon: "🧢" },
  { name: "Other", icon: "✨" },
];

const STEPS = [
  {
    title: "Browse and search",
    text: "Find items by name or category and open any listing for the full details.",
  },
  {
    title: "List an item",
    text: "Switch to selling, add a photo, a price and a description. It takes a minute.",
  },
  {
    title: "One account, two modes",
    text: "Use the same account to buy and to sell, and switch between them any time.",
  },
];

// Available items first, sold items last (the order inside each group stays the same)
const soldLast = (list) =>
  [...list].sort((a, b) => Number(Boolean(a.sold)) - Number(Boolean(b.sold)));

export default function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const productsRef = useRef(null);

  const sellLink = user ? "/add" : "/register";

  function scrollToProducts() {
    productsRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function pickCategory(name) {
    setCategory(name);
    scrollToProducts();
  }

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
        setProducts(soldLast(data));
        setError("");
      })
      .catch(() => setError("Could not load products. Is the server running?"))
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <>
      <section className="hero">
        <h1>Find your next favorite thing</h1>
        <p>Buy and sell pre-loved bags, clothes, shoes and more.</p>
        <form
          className="hero-search"
          onSubmit={(e) => {
            e.preventDefault();
            scrollToProducts();
          }}
        >
          <input
            placeholder="Search for anything..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn">
            Search
          </button>
        </form>
        <div className="hero-actions">
          <button className="btn outline" onClick={scrollToProducts}>
            Browse items
          </button>
          <Link to={sellLink} className="btn outline">
            Start selling
          </Link>
        </div>
      </section>

      <Reveal>
        <section className="section">
          <h2>Shop by category</h2>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <button
                key={c.name}
                className="cat-tile"
                onClick={() => pickCategory(c.name)}
              >
                <span className="cat-icon">{c.icon}</span>
                {c.name}
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      <section className="section" ref={productsRef}>
        <h2>Fresh finds</h2>

        <div className="filters">
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="error">{error}</p>}
        {loading && !error && <p>Loading...</p>}
        {!loading && !error && products.length === 0 && <p>No products found.</p>}

        <div className="grid">
          {products.map((p) => (
            <Link
              to={`/product/${p._id}`}
              className={`card ${p.sold ? "sold" : ""}`}
              key={p._id}
            >
              {p.sold && <span className="sold-badge">Sold out</span>}
              <div className="image">
                {p.imageUrl ? (
                  <img src={imgSrc(p.imageUrl)} alt={p.title} />
                ) : (
                  <span>No image</span>
                )}
              </div>
              <p className="title">{p.title}</p>
              <p className="price">${p.price}</p>
              <p className="category">{p.category}</p>
            </Link>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="section">
          <h2>How it works</h2>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div className="step" key={s.title}>
                <span className="num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="cta">
          <h2>Got something to sell?</h2>
          <p>Give your things a second life and earn from them.</p>
          <Link to={sellLink} className="btn white">
            {user ? "List an item" : "Create a free account"}
          </Link>
        </section>
      </Reveal>
    </>
  );
}