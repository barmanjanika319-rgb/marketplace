import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { SERVER, imgSrc } from "../config";

export default function MyListings() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetch(`${SERVER}/api/products/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) throw new Error(data.error || "Could not load your listings");
        setProducts(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  async function handleDelete(id) {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setError("");
    try {
      const res = await fetch(`${SERVER}/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete");
      setProducts((list) => list.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="listing-head">
        <h1>My listings</h1>
        <Link to="/add" className="btn">
          + Add new item
        </Link>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && !error && <p>Loading...</p>}
      {!loading && !error && products.length === 0 && (
        <p>You have not listed anything yet. Click "Add new item" to start.</p>
      )}
      {!loading && products.length > 0 && (
        <p>
          {products.length} {products.length === 1 ? "listing" : "listings"}
        </p>
      )}

      <div className="grid">
        {products.map((p) => (
          <div className="card" key={p._id}>
            <Link to={`/product/${p._id}`}>
              <div className="image">
                {p.imageUrl ? (
                  <img src={imgSrc(p.imageUrl)} alt={p.title} />
                ) : (
                  <span>No image</span>
                )}
              </div>
              <p className="title">{p.title}</p>
            </Link>
            <p className="price">${p.price}</p>
            <p className="category">{p.category}</p>
            {p.sold && <span className="badge">Sold</span>}
            <div className="actions">
              <Link to={`/product/${p._id}`} className="btn-small">
                View / Edit
              </Link>
              <button className="danger" onClick={() => handleDelete(p._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}