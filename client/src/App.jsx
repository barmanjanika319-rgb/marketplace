import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Footer from "./Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddProduct from "./pages/AddProduct";
import ProductDetail from "./pages/ProductDetail";
import MyListings from "./pages/MyListings";
import "./App.css";

export default function App() {
  const { user, mode, toggleMode, logout } = useAuth();

  return (
    <div className="app">
      <nav className="nav">
        <Link to="/" className="brand">
          Marketplace
        </Link>
        <div className="nav-links">
          {user ? (
            <>
              {mode === "selling" && (
                <>
                  <Link to="/my-listings">My listings</Link>
                  <Link to="/add" className="sell-btn">
                    Sell
                  </Link>
                </>
              )}
              <button className="mode-btn" onClick={toggleMode}>
                {mode === "selling" ? "Switch to buying" : "Switch to selling"}
              </button>
              <span>Hi, {user.name}</span>
              <button onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/add" element={<AddProduct />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}