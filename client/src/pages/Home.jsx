import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import Reveal from "../Reveal";
import ProductCard from "../ProductCard";

const API = `${SERVER}/api/products`;

const CATEGORIES = ["Bags", "Clothes", "Shoes", "Hats", "Other"];
const TILE_CATEGORIES = CATEGORIES.slice(0, 4);

const QUICK = [
  { label: "Pre-loved leather bags", search: "leather" },
  { label: "Boots and shoes for winter", search: "boots" },
  { label: "Cozy sweaters and knitwear", search: "sweater" },
];

const BRANDS = [
  { label: "NIKE", term: "Nike" },
  { label: "PUMA", term: "Puma" },
  { label: "ADIDAS", term: "Adidas" },
  { label: "ZARA", term: "Zara" },
  { label: "UNIQLO", term: "Uniqlo" },
  { label: "LEVI'S", term: "Levi" },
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
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const setCategory = (c) => setSearchParams(c ? { category: c } : {});

  const [products, setProducts] = useState([]);
  const [all, setAll] = useState([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [tab, setTab] = useState("quick");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const productsRef = useRef(null);

  const sellLink = user ? "/add" : "/register";

  function scrollToProducts() {
    productsRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function runSearch(term) {
    setSearch(term);
    scrollToProducts();
  }

  // When a category is chosen (for example from the header), jump to the list
  useEffect(() => {
    if (category) productsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [category]);

  // All products once: used for the category photos, New arrivals and Just listed
  useEffect(() => {
    fetch(API)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAll(Array.isArray(data) ? data : []))
      .catch(() => setAll([]));
  }, []);

  // The filtered list at the bottom
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);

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
  }, [search, category, minPrice, maxPrice]);

  // One photo tile per category, using the newest available product photo
  const tiles = TILE_CATEGORIES.map((name) => {
    const withPhoto = all.filter((p) => p.category === name && p.imageUrl);
    const pick = withPhoto.find((p) => !p.sold) || withPhoto[0];
    return { name, image: pick ? pick.imageUrl : "" };
  });

  const newArrivals = all.filter((p) => !p.sold).slice(0, 4);

  return (
    <>
      <section className="hero-video">
        <video
          className="hero-bg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <div className="hero-overlay" />

        <div className="hero-inner">
          <h1>Find your next favorite thing</h1>

          <div className="glass">
            <form
              className="hero-search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                scrollToProducts();
              }}
            >
              <input
                placeholder="Search for bags, shoes, sweaters..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" aria-label="Search">
                <Search size={20} />
              </button>
            </form>

            <div className="glass-tabs">
              <button
                type="button"
                className={tab === "quick" ? "on" : ""}
                onClick={() => setTab("quick")}
              >
                <Search size={16} /> Quick search
              </button>
              <button
                type="button"
                className={tab === "new" ? "on" : ""}
                onClick={() => setTab("new")}
              >
                <Sparkles size={16} /> Just listed
              </button>
            </div>

            <ul className="suggestions">
              {tab === "quick" &&
                QUICK.map((q) => (
                  <li key={q.label}>
                    <button type="button" onClick={() => runSearch(q.search)}>
                      <span>{q.label}</span>
                      <ArrowUpRight size={18} />
                    </button>
                  </li>
                ))}

              {tab === "new" &&
                newArrivals.slice(0, 3).map((p) => (
                  <li key={p._id}>
                    <Link to={`/product/${p._id}`}>
                      <span>{p.title}</span>
                      <ArrowUpRight size={18} />
                    </Link>
                  </li>
                ))}

              {tab === "new" && newArrivals.length === 0 && (
                <li className="empty">No new listings yet.</li>
              )}
            </ul>
          </div>

          <div className="brand-row">
            <span>Popular brands:</span>
            {BRANDS.map((b) => (
              <button
                key={b.label}
                type="button"
                className="brand-word"
                onClick={() => runSearch(b.term)}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <Reveal>
        <section className="section">
          <div className="cat-photo-grid">
            {tiles.map((t) => (
              <Link
                key={t.name}
                to={`/?category=${t.name}`}
                className="cat-photo"
              >
                {t.image && <img src={imgSrc(t.image)} alt="" />}
                <div className="cat-photo-text">
                  <strong>{t.name.toUpperCase()}</strong>
                  <span>SHOP NOW →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      {newArrivals.length > 0 && (
        <Reveal>
          <section className="section">
            <div className="section-head">
              <h2>NEW ARRIVALS</h2>
              <p>Fresh finds, just listed by our sellers.</p>
            </div>
            <div className="grid four">
              {newArrivals.map((p) => (
                <ProductCard key={p._id} p={p} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <section className="section" ref={productsRef}>
        <h2>All items</h2>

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
          <input
            className="price-input"
            type="number"
            min="0"
            placeholder="Min $"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            className="price-input"
            type="number"
            min="0"
            placeholder="Max $"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        {error && <p className="error">{error}</p>}
        {loading && !error && <p>Loading...</p>}
        {!loading && !error && products.length === 0 && <p>No products found.</p>}

        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p._id} p={p} />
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