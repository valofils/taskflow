import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        TaskFlow
      </Link>
      <div className="navbar-right">
        {user && <span className="navbar-user">{user.name}</span>}
        <button type="button" className="btn btn-outline btn-small" onClick={logout}>
          Se déconnecter
        </button>
      </div>
    </header>
  );
}
