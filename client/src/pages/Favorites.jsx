import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { useFavorites } from "../FavoritesContext";
import { imgSrc } from "../config";
import HeartButton from "../HeartButton";

export default function Favorites() {
  const { user } = useAuth();
  const { items } = useFavorites();

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="page">
      <h1>Favorites</h1>

      {items.length === 0 && (
        <>
          <p>You have not saved anything yet. Tap the heart on an item to save it.</p>
          <Link to="/">Browse products</Link>
        </>
      )}

      <div className="grid">
        {items.map((p) => (
          <Link
            to={`/product/${p._id}`}
            className={`card ${p.sold ? "sold" : ""}`}
            key={p._id}
          >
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
        ))}
      </div>
    </div>
  );
}