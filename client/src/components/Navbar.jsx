import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-100"}`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">C</div>
          <span className="font-semibold text-slate-800">Smart Complaints</span>
        </Link>
        <nav className="hidden md:flex gap-1">
          <NavLink to="/" className={nav} end>Home</NavLink>
          {user && <NavLink to="/complaints" className={nav}>My Complaints</NavLink>}
          {user && <NavLink to="/new" className={nav}>New Complaint</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin" className={nav}>Admin</NavLink>}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden sm:inline text-sm text-slate-600">Hi, {user.name}</span>
              <button onClick={() => { logout(); navigate("/login"); }} className="btn-outline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Login</Link>
              <Link to="/signup" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
