import { Link, useLocation, useSearchParams } from "react-router-dom";

const ITEMS = [
  { label: "All", value: "" },
  { label: "Bags", value: "Bags" },
  { label: "Clothes", value: "Clothes" },
  { label: "Shoes", value: "Shoes" },
  { label: "Hats", value: "Hats" },
  { label: "Other", value: "Other" },
];

export default function CategoryBar() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = pathname === "/" ? params.get("category") || "" : null;

  return (
    <div className="category-bar">
      <div className="category-bar-inner">
        {ITEMS.map((i) => (
          <Link
            key={i.label}
            to={i.value ? `/?category=${i.value}` : "/"}
            className={`cat-link ${current === i.value ? "active" : ""}`}
          >
            {i.label}
          </Link>
        ))}
      </div>
    </div>
  );
}