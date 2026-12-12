import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Search, Sparkles } from "lucide-react";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";
import { AUDIENCES, CATEGORIES } from "../categories";
import Reveal from "../Reveal";
import ProductCard from "../ProductCard";

const API = `${SERVER}/api/products`;

const TILE_AUDIENCES = ["Women", "Men", "Kids"];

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
  const audience = searchParams.get("audience") || "";

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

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

  // The home page is for buying, so the logged-in user's own listings are hidden here
  const withoutMine = (list) =>
    user ? list.filter((p) => String(p.seller) !== String(user.id)) : list;

  function scrollToProducts() {
    productsRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function runSearch(term) {
    setSearch(term);
    scrollToProducts();
  }

  // The "All items" tile clears every filter and shows everything
  function showEverything() {
    setSearchParams({});
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    scrollToProducts();
  }

  // When a group or category is chosen (tile, header list), jump to the list
  useEffect(() => {
    if (category || audience) {
      productsRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [category, audience]);

  // All products once: used for the photo tiles, New arrivals and Just listed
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
    if (audience) params.set("audience", audience);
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
  }, [search, category, audience, minPrice, maxPrice]);

  // Lists without the logged-in user's own products
  const visibleAll = withoutMine(all);
  const visibleProducts = withoutMine(products);

  // One photo tile per group: the newest available product that has a photo
  const tiles = TILE_AUDIENCES.map((name) => {
    const mine = visibleAll.filter((p) => (p.audience || "Unisex") === name);
    const withPhoto = mine.filter((p) => p.imageUrl);
    const pick = withPhoto.find((p) => !p.sold) || withPhoto[0];
    return {
      name,
      image: pick ? pick.imageUrl : "",
      title: pick ? pick.title : "",
      price: pick ? pick.price : null,
      count: mine.filter((p) => !p.sold).length,
    };
  });

  const available = visibleAll.filter((p) => !p.sold);
  const allPhoto =
    available.find((p) => p.imageUrl) || visibleAll.find((p) => p.imageUrl);
  const newArrivals = available.slice(0, 4);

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
                to={`/?audience=${t.name}`}
                className="cat-photo"
              >
                {t.image ? (
                  <img src={imgSrc(t.image)} alt="" />
                ) : (
                  <span className="cat-empty">{t.name}</span>
                )}
                <div className="cat-glass">
                  <strong>{t.name.toUpperCase()}</strong>
                  <span className="glass-line">
                    {t.title ? `${t.title} · $${t.price}` : "No items yet"}
                  </span>
                  <span className="glass-meta">
                    {t.count} {t.count === 1 ? "item" : "items"} available
                  </span>
                  <em>SHOP NOW →</em>
                </div>
              </Link>
            ))}

            <button type="button" className="cat-photo" onClick={showEverything}>
              {allPhoto ? (
                <img src={imgSrc(allPhoto.imageUrl)} alt="" />
              ) : (
                <span className="cat-empty">All items</span>
              )}
              <div className="cat-glass">
                <strong>ALL ITEMS</strong>
                <span className="glass-line">Everything in one place</span>
                <span className="glass-meta">
                  {available.length} {available.length === 1 ? "item" : "items"}{" "}
                  available
                </span>
                <em>SHOP NOW →</em>
              </div>
            </button>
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
          <select
            value={audience}
            onChange={(e) => setParam("audience", e.target.value)}
          >
            <option value="">Everyone</option>
            {AUDIENCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setParam("category", e.target.value)}
          >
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
        {!loading && !error && visibleProducts.length === 0 && (
          <p>No products found.</p>
        )}

        <div className="grid">
          {visibleProducts.map((p) => (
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