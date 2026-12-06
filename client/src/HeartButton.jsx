import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useFavorites } from "./FavoritesContext";

export default function HeartButton({ product, label = false }) {
  const { user } = useAuth();
  const { isFav, toggle } = useFavorites();
  const navigate = useNavigate();
  const active = isFav(product._id);

  function handleClick(e) {
    // The heart sits inside a card link, so stop the link from opening
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    toggle(product);
  }

  if (label) {
    return (
      <button type="button" className="btn outline" onClick={handleClick}>
        {active ? "♥ Saved" : "♡ Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`heart ${active ? "active" : ""}`}
      onClick={handleClick}
      aria-label={active ? "Remove from favorites" : "Save to favorites"}
    >
      {active ? "♥" : "♡"}
    </button>
  );
}