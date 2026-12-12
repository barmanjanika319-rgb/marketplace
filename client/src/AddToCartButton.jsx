import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "./CartContext";
import HeartButton from "./HeartButton";
import { ColorDot, splitColors } from "./ColorPicker";

export default function AddToCartButton({ product, isOwner, onColorChange }) {
  const { add, items } = useCart();

  // Old products have only a color text, so each color counts as 1 in stock
  let variantList = [];
  if (product.variants && product.variants.length > 0) {
    variantList = product.variants;
  } else if (product.category === "Clothes") {
    variantList = splitColors(product.color).map((color) => ({
      color,
      quantity: 1,
    }));
  }

  const inStock = variantList.filter((v) => v.quantity > 0);
  const needsPick = inStock.length > 1;
  const [picked, setPicked] = useState(
    inStock.length === 1 ? inStock[0].color : ""
  );
  const [warn, setWarn] = useState(false);

  const inCart = items.find((i) => i._id === product._id);
  const canPick =
    variantList.length > 1 && !product.sold && !isOwner && !inCart;

  function handleAdd() {
    if (needsPick && !picked) {
      setWarn(true);
      return;
    }
    add(product, picked);
  }

  function choose(color) {
    setPicked(color);
    setWarn(false);
    // Tell the product page, so it can show the photo of this color
    if (onColorChange) onColorChange(color);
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
            {variantList.map((v) => {
              const out = v.quantity === 0;
              return (
                <button
                  type="button"
                  key={v.color}
                  disabled={out}
                  className={`color-opt ${picked === v.color ? "on" : ""}`}
                  onClick={() => choose(v.color)}
                >
                  <ColorDot color={v.color} /> {v.color}
                  {out
                    ? " (sold out)"
                    : v.quantity <= 3
                    ? ` (${v.quantity} left)`
                    : ""}
                </button>
              );
            })}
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