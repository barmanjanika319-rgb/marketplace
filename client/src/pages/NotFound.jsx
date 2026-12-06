import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>We could not find that page.</p>
      <Link to="/" className="btn">
        Back to home
      </Link>
    </div>
  );
}