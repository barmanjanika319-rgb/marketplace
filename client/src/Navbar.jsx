import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Store,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";

function IconLink({ to, label, badge = 0, children }) {
  return (
    <NavLink
      to={to}
      end
      title={label}
      aria-label={label}
      className={({ isActive }) => `icon-link ${isActive ? "active" : ""}`}
    >
      {children}
      <span className="icon-label">{label}</span>
      {badge > 0 && <span className="badge-dot">{badge}</span>}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, mode, toggleMode, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate("/");
  }

  const initial = user ? user.name.trim().charAt(0).toUpperCase() : "";

  return (
    <div className="topbar">
      <Link to="/" className="logo">
        <img src="/Meguri.svg" alt="" width="100" height="60" />
        {/* <span>Meguri</span> */}
      </Link>

      <div className="top-actions">
        {user && (
          <div className="mode-switch" role="group" aria-label="Switch mode">
            <button
              className={mode === "buying" ? "on" : ""}
              onClick={() => mode !== "buying" && toggleMode()}
            >
              Buying
            </button>
            <button
              className={mode === "selling" ? "on" : ""}
              onClick={() => mode !== "selling" && toggleMode()}
            >
              Selling
            </button>
          </div>
        )}

        {user && mode === "selling" && (
          <>
            <Link to="/add" className="sell-cta">
              <Plus size={18} /> Sell
            </Link>
            <IconLink to="/dashboard" label="Dashboard">
              <LayoutDashboard size={22} />
            </IconLink>
            <IconLink to="/my-listings" label="Listings">
              <Store size={22} />
            </IconLink>
            <IconLink to="/seller-orders" label="Received">
              <Inbox size={22} />
            </IconLink>
          </>
        )}

        {user && (
          <IconLink to="/favorites" label="Favorites">
            <Heart size={22} />
          </IconLink>
        )}

        <IconLink to="/cart" label="Cart" badge={items.length}>
          <ShoppingCart size={22} />
        </IconLink>

        {user ? (
          <div className="user-menu" ref={menuRef}>
            <button
              className="avatar-btn"
              onClick={() => setOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={open}
            >
              <span className="avatar">{initial}</span>
              <ChevronDown size={16} />
            </button>
            {open && (
              <div className="dropdown" role="menu">
                <div className="dropdown-head">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <Link to="/orders" onClick={() => setOpen(false)}>
                  <Package size={16} /> My orders
                </Link>
                <Link to="/favorites" onClick={() => setOpen(false)}>
                  <Heart size={16} /> Favorites
                </Link>
                <button className="menu-btn" onClick={handleLogout}>
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="auth-link">
              Log in
            </Link>
            <Link to="/register" className="sell-cta">
              Sign up
            </Link>
          </>
        )}
      </div>
    </div>
  );
}