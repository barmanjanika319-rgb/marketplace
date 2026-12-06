import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { SERVER } from "./config";

function Stars({ value }) {
  const full = Math.round(value);
  return (
    <span className="stars">
      {"★".repeat(full)}
      {"☆".repeat(5 - full)}
    </span>
  );
}

export default function Reviews({ productId }) {
  const { user, token } = useAuth();
  const [data, setData] = useState({ reviews: [], count: 0, average: 0 });
  const [eligible, setEligible] = useState({
    canReview: false,
    alreadyReviewed: false,
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetch(`${SERVER}/api/reviews/product/${productId}`)
      .then((res) => res.json())
      .then((d) => {
        if (d.reviews) setData(d);
      })
      .catch(() => {});

    if (!token) {
      setEligible({ canReview: false, alreadyReviewed: false });
      return;
    }
    fetch(`${SERVER}/api/reviews/eligibility/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((d) => {
        if (typeof d.canReview === "boolean") setEligible(d);
      })
      .catch(() => {});
  }, [productId, token, version]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${SERVER}/api/reviews/${productId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: Number(rating), comment }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not save your review");
      setComment("");
      setRating(5);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reviews">
      <h2>Reviews</h2>

      <div className="review-summary">
        {data.count > 0 ? (
          <>
            <Stars value={data.average} />
            <strong>{data.average}</strong>
            <span>
              ({data.count} {data.count === 1 ? "review" : "reviews"})
            </span>
          </>
        ) : (
          <span>No reviews yet.</span>
        )}
      </div>

      {eligible.canReview && (
        <form className="auth-form review-form" onSubmit={handleSubmit}>
          <label className="file-label">
            Your rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Good</option>
              <option value={3}>3 - Okay</option>
              <option value={2}>2 - Poor</option>
              <option value={1}>1 - Bad</option>
            </select>
          </label>
          <textarea
            rows={3}
            maxLength={500}
            placeholder="Write a short review (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Submit review"}
          </button>
        </form>
      )}

      {eligible.alreadyReviewed && <p className="category">You reviewed this product.</p>}
      {!eligible.canReview && !eligible.alreadyReviewed && (
        <p className="category">
          {user
            ? "You can review a product after your order for it is delivered."
            : "Log in and buy this product to leave a review."}
        </p>
      )}

      <div className="review-list">
        {data.reviews.map((r) => (
          <div className="review" key={r._id}>
            <div className="review-top">
              <Stars value={r.rating} />
              <strong>{r.reviewerName}</strong>
              <span className="category">
                {new Date(r.createdAt).toLocaleDateString()}
              </span>
            </div>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}