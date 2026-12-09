import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "./CartContext";
import HeartButton from "./HeartButton";
import { ColorDot, splitColors } from "./ColorPicker";

export default function AddToCartButton({ product, isOwner }) {
  const { add, has, items } = useCart();
  const options =
    product.category === "Clothes" ? splitColors(product.color) : [];
  const [picked, setPicked] = useState(options.length === 1 ? options[0] : "");
  const [warn, setWarn] = useState(false);

  const inCart = items.find((i) => i._id === product._id);
  const canPick = options.length > 1 && !product.sold && !isOwner && !inCart;

  function handleAdd() {
    if (options.length > 1 && !picked) {
      setWarn(true);
      return;
    }
    add(product, picked);
  }

  let main;
  if (product.sold) {
    main = <p className="badge">Sold out</p>;
  } else if (isOwner) {
    main = <p className="category">This is your listing.</p>;
  } else if (inCart) {
    main = (
      <>
        <span>Added to cart{inCart.color ? ` · ${inCart.color}` : ""}</span>
        <Link to="/cart" className="btn outline">
          View cart
        </Link>
      </>
    );
  } else {
    main = (
      <button className="btn" onClick={handleAdd}>
        Add to cart
      </button>
    );
  }

  return (
    <div className="cart-block">
      {canPick && (
        <div className="color-pick">
          <span className="picker-label">
            Choose a color{picked ? `: ${picked}` : ""}
          </span>
          <div className="color-options">
            {options.map((c) => (
              <button
                type="button"
                key={c}
                className={`color-opt ${picked === c ? "on" : ""}`}
                onClick={() => {
                  setPicked(c);
                  setWarn(false);
                }}
              >
                <ColorDot color={c} /> {c}
              </button>
            ))}
          </div>
          {warn && <p className="error">Please choose a color first.</p>}
        </div>
      )}

      <div className="cart-action">
        {main}
        {!isOwner && <HeartButton product={product} label />}
      </div>
    </div>
  );
}