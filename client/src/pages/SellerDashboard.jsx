import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Plus, Star } from "lucide-react";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";

const fmt = (n) =>
  Number(n || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const money = (n) => `$${fmt(n)}`;

function monthLabel(key) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, {
    month: "short",
  });
}

// Big light number: whole part dark, cents in soft gray
function Big({ value }) {
  const [whole, cents] = Number(value || 0).toFixed(2).split(".");
  return (
    <p className="dx-big">
      <small>$</small>
      {Number(whole).toLocaleString()}
      <span>.{cents}</span>
    </p>
  );
}

export default function SellerDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [hover, setHover] = useState(null);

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

  if (error) {
    return (
      <div className="dx">
        <p className="error">{error}</p>
      </div>
    );
  }
  if (!stats) {
    return (
      <div className="dx">
        <p>Loading...</p>
      </div>
    );
  }

  const months = stats.months;
  const max = Math.max(...months.map((m) => m.revenue), 1);
  const peak = months.reduce(
    (best, m, i) => (m.revenue > months[best].revenue ? i : best),
    0
  );
  const hi = hover ?? peak;

  const thisMonth = months[months.length - 1].revenue;
  const lastMonth = months[months.length - 2].revenue;
  const diff = thisMonth - lastMonth;

  const { placed, shipped, delivered } = stats.status;
  const total = placed + shipped + delivered;
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);
  const dDeg = total ? (delivered / total) * 360 : 0;
  const sDeg = total ? (shipped / total) * 360 : 0;
  const ring = total
    ? `conic-gradient(#8fd3cb 0deg ${dDeg}deg, #e8f48c ${dDeg}deg ${dDeg + sDeg}deg, #d9d9e3 ${dDeg + sDeg}deg 360deg)`
    : "#e9e9f0";

  const average = stats.soldItems ? stats.revenue / stats.soldItems : 0;
  const recent = stats.recent || [];
  const first = user ? user.name.split(" ")[0] : "";

  return (
    <div className="dx">
      <div className="dx-top">
        <div>
          <p className="dx-crumb">
            Home <span>→</span> Seller dashboard
          </p>
          <h1>Seller dashboard</h1>
          <p className="dx-sub">
            Welcome back, {first}. Here is how your shop is doing.
          </p>
        </div>
        <div className="dx-pills">
          <span className="dx-chip">Last 6 months</span>
          <Link to="/add" className="dx-pill dark">
            <Plus size={18} /> Add new item
          </Link>
        </div>
      </div>

      <div className="dx-grid">
        {/* Revenue */}
        <section className="dx-card span-2">
          <div className="dx-card-head">
            <h2>Revenue</h2>
            <Link to="/seller-orders" className="dx-round" aria-label="Orders received">
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <span className="dx-label">Total revenue</span>
          <Big value={stats.revenue} />
          <p className={`dx-delta ${diff >= 0 ? "up" : "down"}`}>
            {diff >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {money(Math.abs(diff))} <span>vs last month</span>
          </p>

          <div className="dx-splits">
            <div className="dx-split">
              <span>Delivered</span>
              <div className="dx-track">
                <div
                  className="dx-fill"
                  style={{ width: `${Math.max(pct(delivered), 14)}%` }}
                >
                  <em>{pct(delivered)}%</em>
                </div>
              </div>
            </div>
            <div className="dx-split">
              <span>In progress</span>
              <div className="dx-track">
                <div
                  className="dx-fill soft"
                  style={{ width: `${Math.max(pct(placed + shipped), 14)}%` }}
                >
                  <em>{pct(placed + shipped)}%</em>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Items sold */}
        <section className="dx-card sage">
          <div className="dx-card-head">
            <h2>Items sold</h2>
            <Link to="/my-listings" className="dx-round" aria-label="My listings">
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <p className="dx-big">{stats.soldItems}</p>
          <span className="dx-label">Average {money(average)} per item</span>
          <div className="dx-sage-foot">
            <span className="dx-chip light">{stats.activeListings} active</span>
            <span className="dx-chip light">
              <Star size={13} />
              {stats.rating.count > 0 ? stats.rating.average : "-"}
            </span>
          </div>
        </section>

        {/* Revenue by month */}
        <section className="dx-card span-2">
          <div className="dx-card-head">
            <h2>Revenue by month</h2>
            <span className="dx-chip tint">This month {money(thisMonth)}</span>
          </div>
          <div className="dx-bars">
            {months.map((m, i) => {
              const h = Math.max((m.revenue / max) * 100, 5);
              return (
                <div
                  className="dx-bar-col"
                  key={m.month}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  <div className="dx-bar-area">
                    {i === hi && m.revenue > 0 && (
                      <span className="dx-tip" style={{ bottom: `calc(${h}% + 8px)` }}>
                        {money(m.revenue)}
                      </span>
                    )}
                    <div
                      className={`dx-bar ${i === hi ? "hot" : ""}`}
                      style={{ height: `${h}%` }}
                    />
                  </div>
                  <span className="dx-bar-label">{monthLabel(m.month)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order status ring */}
        <section className="dx-card">
          <div className="dx-card-head">
            <h2>Order status</h2>
            <Link to="/seller-orders" className="dx-round" aria-label="Orders received">
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="dx-donut-wrap">
            <div className="dx-donut" style={{ background: ring }}>
              <div className="dx-donut-hole">
                <strong>{total ? `${pct(delivered)}%` : "-"}</strong>
                <span>delivered</span>
              </div>
            </div>
          </div>
          <div className="dx-trio">
            <div>
              <b>{placed}</b>
              <span>To ship</span>
            </div>
            <div>
              <b>{shipped}</b>
              <span>Shipped</span>
            </div>
            <div>
              <b>{delivered}</b>
              <span>Delivered</span>
            </div>
          </div>
        </section>

        {/* Recent sales */}
        <section className="dx-card span-2">
          <div className="dx-card-head">
            <h2>Recent sales</h2>
            <Link to="/seller-orders" className="dx-round" aria-label="Orders received">
              <ArrowUpRight size={18} />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="dx-empty">
              No sales yet. When someone buys your items, they will appear here.
            </p>
          ) : (
            <div className="dx-recent">
              {recent.map((r, i) => (
                <div className="dx-row" key={`${r.product}-${i}`}>
                  <div className="dx-thumb">
                    {r.imageUrl ? (
                      <img src={imgSrc(r.imageUrl)} alt="" />
                    ) : (
                      <span>No image</span>
                    )}
                  </div>
                  <div className="dx-row-info">
                    <Link to={`/product/${r.product}`}>{r.title}</Link>
                    <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span className={`dx-status ${r.status}`}>{r.status}</span>
                  <span className="dx-amount">{money(r.price)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Call to action */}
        <section className="dx-card dark">
          <div>
            <h2>Ready to list more?</h2>
            <p>Add a new item and reach more buyers.</p>
          </div>
          <Link to="/add" className="dx-pill lime">
            <Plus size={18} /> Add new item
          </Link>
        </section>
      </div>
    </div>
  );
}