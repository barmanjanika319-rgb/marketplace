import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">Marketplace</p>
          <p>Buy and sell pre-loved finds. A full-stack portfolio project.</p>
        </div>
        <div>
          <p className="footer-title">Explore</p>
          <Link to="/">Home</Link>
          {user ? (
            <Link to="/add">Sell an item</Link>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
        </div>
        <div>
          <p className="footer-title">Project</p>
          <a
            href="https://github.com/barmanjanika319-rgb/marketplace"
            target="_blank"
            rel="noreferrer"
          >
            Source code on GitHub
          </a>
          <span>React · Node.js · Express · MongoDB</span>
        </div>
      </div>
      <p className="footer-bottom">
        © {new Date().getFullYear()} Marketplace. Built for learning.
      </p>
    </footer>
  );
}