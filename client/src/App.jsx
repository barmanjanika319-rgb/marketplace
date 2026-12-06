import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";
import Footer from "./Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddProduct from "./pages/AddProduct";
import ProductDetail from "./pages/ProductDetail";
import MyListings from "./pages/MyListings";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import SellerOrders from "./pages/SellerOrders";
import SellerDashboard from "./pages/SellerDashboard";
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";
import "./App.css";

export default function App() {
  const { user, mode, toggleMode, logout } = useAuth();
  const { items } = useCart();

  return (
    <div className="app">
      <nav className="nav">
        <Link to="/" className="brand">
          Marketplace
        </Link>
        <div className="nav-links">
          <Link to="/cart">Cart ({items.length})</Link>
          {user ? (
            <>
              <Link to="/favorites">Favorites</Link>
              <Link to="/orders">My orders</Link>
              {mode === "selling" && (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/my-listings">My listings</Link>
                  <Link to="/seller-orders">Orders received</Link>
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
          <Route path="/dashboard" element={<SellerDashboard />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/seller-orders" element={<SellerOrders />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}