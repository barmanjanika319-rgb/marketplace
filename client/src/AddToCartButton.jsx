import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "./CartContext";
import HeartButton from "./HeartButton";
import { splitColors } from "./ColorPicker";
import { splitSizes } from "./SizePicker";
import { toneColor } from "./colorTone";

// The chosen color is owned by the product page (color + onColorChange),
// so the thumbnails and the swatches always stay in sync.
// The chosen size only matters here, so it is kept inside this component.
export default function AddToCartButton({
  product,
  isOwner,
  color = "",
  onColorChange,
}) {
  const { add, items } = useCart();
  const [warn, setWarn] = useState(false);
  const [sizeWarn, setSizeWarn] = useState(false);

  // Old products have only a color text, so each color counts as 1 in stock
  let variantList = [];
  if (product.variants && product.variants.length > 0) {
    variantList = product.variants;
  } else if (product.category === "Clothes") {
    variantList = splitColors(product.color).map((c) => ({
      color: c,
      quantity: 1,
    }));
  }

  const sizeOptions =
    product.category === "Clothes" ? splitSizes(product.size) : [];
  const [size, setSize] = useState(
    sizeOptions.length === 1 ? sizeOptions[0] : ""
  );

  const inStock = variantList.filter((v) => v.quantity > 0);
  const needsPick = inStock.length > 1;
  const single = inStock.length === 1 ? inStock[0].color : "";
  const picked = inStock.some((v) => v.color === color) ? color : single;
  const pickedVariant = variantList.find((v) => v.color === picked);

  const inCart = items.find((i) => i._id === product._id);
  const canBuy = !product.sold && !isOwner && !inCart;
  const canPick = variantList.length > 1 && canBuy;
  const canPickSize = sizeOptions.length > 1 && canBuy;

  function handleAdd() {
    const colorMissing = needsPick && !picked;
    const sizeMissing = sizeOptions.length > 1 && !size;
    setWarn(colorMissing);
    setSizeWarn(sizeMissing);
    if (colorMissing || sizeMissing) return;
    add(product, picked, size);
  }

  function choose(c) {
    setWarn(false);
    if (onColorChange) onColorChange(c);
  }

  let main;
  if (product.sold) {
    main = <p className="badge">Sold out</p>;
  } else if (isOwner) {
    main = <p className="category">This is your listing.</p>;
  } else if (inCart) {
    main = (
      <>
        <span>
          Added to cart
          {inCart.color ? ` · ${inCart.color}` : ""}
          {inCart.size ? ` · ${inCart.size}` : ""}
        </span>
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
    <div className="pd-cart">
      {canPick && (
        <div className="pd-group">
          <span className="pd-label">Color{picked ? ` · ${picked}` : ""}</span>
          <div className="pd-swatches">
            {variantList.map((v) => {
              const out = v.quantity === 0;
              const bg = toneColor(v.color);
              const label = out
                ? `${v.color} (sold out)`
                : v.quantity <= 3
                ? `${v.color} (${v.quantity} left)`
                : v.color;
              return (
                <button
                  type="button"
                  key={v.color}
                  disabled={out}
                  className={`pd-swatch ${picked === v.color ? "on" : ""}`}
                  style={bg ? { background: bg } : undefined}
                  title={label}
                  aria-label={label}
                  aria-pressed={picked === v.color}
                  onClick={() => choose(v.color)}
                >
                  {!bg && v.color.charAt(0).toUpperCase()}
                </button>
              );
            })}
          </div>
          {pickedVariant && pickedVariant.quantity <= 3 && (
            <p className="pd-note">Only {pickedVariant.quantity} left</p>
          )}
          {warn && <p className="error">Please choose a color first.</p>}
        </div>
      )}

      {sizeOptions.length > 0 && (
        <div className="pd-group">
          <span className="pd-label">
            Size{canPickSize && size ? ` · ${size}` : ""}
          </span>
          <div className="pd-sizes">
            {sizeOptions.map((s) =>
              canPickSize ? (
                <button
                  type="button"
                  key={s}
                  className={`pd-sizebtn ${size === s ? "on" : ""}`}
                  aria-pressed={size === s}
                  onClick={() => {
                    setSize(s);
                    setSizeWarn(false);
                  }}
                >
                  {s}
                </button>
              ) : (
                <span className="pd-size" key={s}>
                  {s}
                </span>
              )
            )}
          </div>
          {sizeWarn && <p className="error">Please choose a size first.</p>}
        </div>
      )}

      <div className="pd-buy">
        {main}
        {!isOwner && (
          <span className="pd-heart">
            <HeartButton product={product} />
          </span>
        )}
      </div>
    </div>
  );
}