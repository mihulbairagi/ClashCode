import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          Clash<span className="brand-accent">Code</span>
        </Link>

        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              <span className="rating-pill">
                {user?.username} · {user?.rating ?? 1200}
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>

      <style>{`
        .navbar {
          border-bottom: 1px solid var(--border);
          background: var(--panel);
        }
        .navbar-inner {
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .brand {
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 20px;
          letter-spacing: -0.02em;
        }
        .brand-accent {
          color: var(--accent);
        }
        .navbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .rating-pill {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--text-muted);
          background: var(--panel-raised);
          border: 1px solid var(--border);
          padding: 6px 12px;
          border-radius: 999px;
        }
      `}</style>
    </nav>
  )
}
