import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import TakeTest from "./pages/TakeTest.jsx";
import Result from "./pages/Result.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Admin from "./pages/Admin.jsx";

function Protected({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/" replace />;
  return children;
}

function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">Mock<b>Test</b></span>
        </Link>
        <nav className="topbar-right" aria-label="Main">
          {user?.role === "ADMIN" && <Link className="navlink" to="/admin">Admin</Link>}
          <span className="user-chip">
            <span className="avatar" aria-hidden="true">{initial}</span>
            <span className="user-name">{user?.name}</span>
          </span>
          <button className="btn btn-ghost btn-small" onClick={() => { logout(); navigate("/login"); }}>
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      {user && <NavBar />}
      <main className={user ? "container" : "auth-main"}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/exam/:id" element={<Protected><TakeTest /></Protected>} />
          <Route path="/result/:attemptId" element={<Protected><Result /></Protected>} />
          <Route path="/leaderboard/:id" element={<Protected><Leaderboard /></Protected>} />
          <Route path="/admin" element={<Protected adminOnly><Admin /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
