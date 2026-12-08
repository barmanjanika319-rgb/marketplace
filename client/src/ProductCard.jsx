import { Link } from "react-router-dom";
import { imgSrc } from "./config";
import HeartButton from "./HeartButton";

export default function ProductCard({ p }) {
  return (
    <Link to={`/product/${p._id}`} className={`card ${p.sold ? "sold" : ""}`}>
      {p.sold && <span className="sold-badge">Sold out</span>}
      <HeartButton product={p} />
      <div className="image">
        {p.imageUrl ? (
          <img src={imgSrc(p.imageUrl)} alt={p.title} />
        ) : (
          <span>No image</span>
        )}
      </div>
      <p className="title">{p.title}</p>
      <p className="price">${p.price}</p>
      <p className="category">{p.category}</p>
    </Link>
  );
}