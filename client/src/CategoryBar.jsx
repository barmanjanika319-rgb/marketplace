import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CATEGORIES } from "./categories";

export default function CategoryBar() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const onHome = pathname === "/";
  const category = params.get("category") || "";
  const audience = params.get("audience") || "";

  const allActive = onHome && !category && !audience;

  return (
    <div className="category-bar">
      <div className="category-bar-inner">
        <Link to="/" className={`cat-link ${allActive ? "active" : ""}`}>
          All
        </Link>
        {CATEGORIES.map((name) => (
          <Link
            key={name}
            to={`/?category=${encodeURIComponent(name)}`}
            className={`cat-link ${onHome && category === name ? "active" : ""}`}
          >
            {name}
          </Link>
        ))}
      </div>
    </div>
  );
}