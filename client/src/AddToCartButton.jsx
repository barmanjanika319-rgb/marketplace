import { Link } from "react-router-dom";
import { useCart } from "./CartContext";
import HeartButton from "./HeartButton";

export default function AddToCartButton({ product, isOwner }) {
  const { add, has } = useCart();

  let main;
  if (product.sold) {
    main = <p className="badge">Sold out</p>;
  } else if (isOwner) {
    main = <p className="category">This is your listing.</p>;
  } else if (has(product._id)) {
    main = (
      <>
        <span>Added to cart</span>
        <Link to="/cart" className="btn outline">
          View cart
        </Link>
      </>
    );
  } else {
    main = (
      <button className="btn" onClick={() => add(product)}>
        Add to cart
      </button>
    );
  }

  return (
    <div className="cart-action">
      {main}
      {!isOwner && <HeartButton product={product} label />}
    </div>
  );
}