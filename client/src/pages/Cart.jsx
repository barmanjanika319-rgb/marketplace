import { Link } from "react-router-dom";
import { useCart } from "../CartContext";
import { imgSrc } from "../config";

export default function Cart() {
  const { items, remove, total } = useCart();

  return (
    <div className="page">
      <h1>Your cart</h1>

      {items.length === 0 ? (
        <>
          <p>Your cart is empty.</p>
          <Link to="/">Browse products</Link>
        </>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div className="cart-item" key={item._id}>
                <div className="cart-thumb">
                  {item.imageUrl ? (
                    <img src={imgSrc(item.imageUrl)} alt={item.title} />
                  ) : (
                    <span>No image</span>
                  )}
                </div>
                <div className="cart-info">
                  <Link to={`/product/${item._id}`}>{item.title}</Link>
                  <p className="price">${item.price}</p>
                  {item.color && <p className="category">Color: {item.color}</p>}
                  {item.size && <p className="category">Size: {item.size}</p>}
                </div>
                <button className="link-btn" onClick={() => remove(item._id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <span>Total ({items.length} items)</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <Link to="/checkout" className="btn">
            Checkout
          </Link>
        </>
      )}
    </div>
  );
}