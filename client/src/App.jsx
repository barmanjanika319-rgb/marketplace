import { Link, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddProduct from "./pages/AddProduct";
import "./App.css";
import ProductDetail from "./pages/ProductDetail";

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav className="nav">
        <Link to="/" className="brand">
          Marketplace
        </Link>
        <div className="nav-links">
          {user ? (
            <>
              {user.role === "seller" && (
                <Link to="/add" className="sell-btn">
                  Sell
                </Link>
              )}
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

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/add" element={<AddProduct />} />
        <Route path="/product/:id" element={<ProductDetail />} />
      </Routes>
    </>
  );
}