import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER } from "../config";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

function monthLabel(key) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, {
    month: "short",
  });
}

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

  return (
    <div className="page">
      <div className="listing-head">
        <h1>Seller dashboard</h1>
        <div className="actions">
          <Link to="/my-listings" className="btn-small">
            My listings
          </Link>
          <Link to="/seller-orders" className="btn-small">
            Orders received
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Total revenue</span>
          <p className="stat-value">{money(stats.revenue)}</p>
        </div>
        <div className="stat-card">
          <span>Items sold</span>
          <p className="stat-value">{stats.soldItems}</p>
        </div>
        <div className="stat-card">
          <span>Active listings</span>
          <p className="stat-value">{stats.activeListings}</p>
        </div>
        <div className="stat-card">
          <span>Average rating</span>
          <p className="stat-value">
            {stats.rating.count > 0 ? `★ ${stats.rating.average}` : "-"}
          </p>
          <span className="category">
            {stats.rating.count} {stats.rating.count === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      <h2>Orders by status</h2>
      <div className="stat-grid">
        <div className="stat-card">
          <span>To ship (placed)</span>
          <p className="stat-value">{stats.status.placed}</p>
        </div>
        <div className="stat-card">
          <span>Shipped</span>
          <p className="stat-value">{stats.status.shipped}</p>
        </div>
        <div className="stat-card">
          <span>Delivered</span>
          <p className="stat-value">{stats.status.delivered}</p>
        </div>
      </div>

      <h2>Revenue, last 6 months</h2>
      <div className="chart">
        {stats.months.map((m) => (
          <div className="bar-col" key={m.month}>
            <span className="bar-value">{m.revenue > 0 ? money(m.revenue) : ""}</span>
            <div className="bar-wrap">
              <div className="bar" style={{ height: `${(m.revenue / max) * 100}%` }} />
            </div>
            <span className="bar-label">{monthLabel(m.month)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}