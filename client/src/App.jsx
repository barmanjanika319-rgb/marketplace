import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import CategoryBar from "./CategoryBar";
import Footer from "./Footer";
import SellerLayout from "./SellerLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddProduct from "./pages/AddProduct";
import ProductPage from "./pages/ProductPage";
import MyListings from "./pages/MyListings";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import SellerOrders from "./pages/SellerOrders";
import SellerDashboard from "./pages/SellerDashboard";
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";
import "./App.css";

const SELLER_PATHS = ["/dashboard", "/my-listings", "/seller-orders", "/add"];

export default function App() {
  const { pathname } = useLocation();
  const inSellerArea = SELLER_PATHS.includes(pathname);

  return (
    <div className="app">
      <header className="site-header">
        <Navbar />
        {!inSellerArea && <CategoryBar />}
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<SellerLayout />}>
            <Route path="/add" element={<AddProduct />} />
            <Route path="/dashboard" element={<SellerDashboard />} />
            <Route path="/my-listings" element={<MyListings />} />
            <Route path="/seller-orders" element={<SellerOrders />} />
          </Route>

          <Route path="/product/:id" element={<ProductPage />} />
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