import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { Home, Inbox, LayoutGrid, Plus, Store } from "lucide-react";
import { useAuth } from "./AuthContext";

const LINKS = [
  { to: "/dashboard", label: "Dashboard", Icon: LayoutGrid },
  { to: "/my-listings", label: "My listings", Icon: Store },
  { to: "/seller-orders", label: "Orders received", Icon: Inbox },
  { to: "/add", label: "Add new item", Icon: Plus },
];

export default function SellerLayout() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="seller-shell">
      <aside className="rail">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            aria-label={label}
            className={({ isActive }) => `rail-btn ${isActive ? "on" : ""}`}
          >
            <Icon size={20} />
          </NavLink>
        ))}
        <span className="rail-gap" />
        <Link
          to="/"
          title="Back to shop"
          aria-label="Back to shop"
          className="rail-btn"
        >
          <Home size={20} />
        </Link>
      </aside>

      <div className="seller-main">
        <Outlet />
      </div>
    </div>
  );
}