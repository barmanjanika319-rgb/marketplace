import { Route, Routes } from "react-router-dom";
import Navbar from "./Navbar";
import CategoryBar from "./CategoryBar";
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
  return (
    <div className="app">
      <header className="site-header">
        <Navbar />
        <CategoryBar />
      </header>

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