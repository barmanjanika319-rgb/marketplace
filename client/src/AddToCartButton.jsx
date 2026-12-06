import { Link } from "react-router-dom";
import { useCart } from "./CartContext";

export default function AddToCartButton({ product, isOwner }) {
  const { add, has } = useCart();

  if (product.sold) {
    return <p className="badge">Sold out</p>;
  }

  if (isOwner) {
    return <p className="category">This is your listing.</p>;
  }

  if (has(product._id)) {
    return (
      <div className="cart-action">
        <span>Added to cart</span>
        <Link to="/cart" className="btn outline">
          View cart
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-action">
      <button className="btn" onClick={() => add(product)}>
        Add to cart
      </button>
    </div>
  );
}