import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Clock,
  DollarSign,
  PackageCheck,
  Plus,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

function monthLabel(key) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, {
    month: "short",
  });
}

const STATUS_ROWS = [
  { key: "placed", label: "To ship", Icon: Clock },
  { key: "shipped", label: "Shipped", Icon: Truck },
  { key: "delivered", label: "Delivered", Icon: PackageCheck },
];

export default function SellerDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${SERVER}/api/stats/seller`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || "Could not load your dashboard");
        setStats(data);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  if (error) {
    return (
      <div className="page">
        <p className="error">{error}</p>
      </div>
    );
  }
  if (!stats) {
    return (
      <div className="page">
        <p>Loading...</p>
      </div>
    );
  }

  const max = Math.max(...stats.months.map((m) => m.revenue), 1);
  const totalOrders =
    stats.status.placed + stats.status.shipped + stats.status.delivered;
  const average = stats.soldItems ? stats.revenue / stats.soldItems : 0;
  const recent = stats.recent || [];
  const reviewWord = stats.rating.count === 1 ? "review" : "reviews";

  const cards = [
    {
      label: "Total revenue",
      value: money(stats.revenue),
      note: `Average ${money(average)} per item`,
      Icon: DollarSign,
      tone: "pink",
    },
    {
      label: "Items sold",
      value: stats.soldItems,
      note: `${stats.status.placed} waiting to ship`,
      Icon: ShoppingBag,
      tone: "blue",
    },
    {
      label: "Active listings",
      value: stats.activeListings,
      note: `${stats.soldListings} already sold`,
      Icon: Store,
      tone: "green",
    },
    {
      label: "Average rating",
      value: stats.rating.count > 0 ? stats.rating.average : "-",
      note: `${stats.rating.count} ${reviewWord}`,
      Icon: Star,
      tone: "amber",
    },
  ];

  return (
    <div className="page">
      <div className="dash-head">
        <div>
          <h1>Welcome back, {user.name.split(" ")[0]}</h1>
          <p>Here is how your shop is doing.</p>
        </div>
        <div className="dash-actions">
          <Link to="/my-listings" className="dash-link">
            My listings
          </Link>
          <Link to="/seller-orders" className="dash-link">
            Orders received
          </Link>
          <Link to="/add" className="sell-cta">
            <Plus size={18} /> Add new item
          </Link>
        </div>
      </div>

      <div className="dash-stats">
        {cards.map((c) => (
          <div className="dash-stat" key={c.label}>
            <span className={`dash-icon tone-${c.tone}`}>
              <c.Icon size={22} />
            </span>
            <div>
              <span className="dash-label">{c.label}</span>
              <p className="dash-value">{c.value}</p>
              <span className="dash-note">{c.note}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-panel">
          <h2>Revenue, last 6 months</h2>
          <div className="dash-chart">
            {stats.months.map((m) => (
              <div
                className="dash-bar-col"
                key={m.month}
                title={`${monthLabel(m.month)}: ${money(m.revenue)}`}
              >
                <span className="dash-bar-value">
                  {m.revenue > 0 ? money(m.revenue) : ""}
                </span>
                <div className="dash-bar-wrap">
                  <div
                    className="dash-bar"
                    style={{ height: `${(m.revenue / max) * 100}%` }}
                  />
                </div>
                <span className="dash-bar-label">{monthLabel(m.month)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-panel">
          <h2>Orders by status</h2>
          {STATUS_ROWS.map(({ key, label, Icon }) => {
            const count = stats.status[key];
            const pct = totalOrders ? Math.round((count / totalOrders) * 100) : 0;
            return (
              <div className="status-row" key={key}>
                <div className="status-top">
                  <span>
                    <Icon size={16} /> {label}
                  </span>
                  <strong>{count}</strong>
                </div>
                <div className="status-track">
                  <div
                    className={`status-fill ${key}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="dash-panel">
        <h2>Recent sales</h2>
        {recent.length === 0 ? (
          <p className="category">
            No sales yet. When someone buys your items, they will appear here.
          </p>
        ) : (
          <div className="recent-list">
            {recent.map((r, i) => (
              <div className="recent-item" key={`${r.product}-${i}`}>
                <div className="recent-thumb">
                  {r.imageUrl ? (
                    <img src={imgSrc(r.imageUrl)} alt="" />
                  ) : (
                    <span>No image</span>
                  )}
                </div>
                <div className="recent-info">
                  <Link to={`/product/${r.product}`}>{r.title}</Link>
                  <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <span className="badge">{r.status}</span>
                <span className="recent-price">{money(r.price)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}