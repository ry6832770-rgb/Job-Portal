import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
  PlusCircle,
  Bookmark,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl, getDashboardPathByRole } from '../utils/formatters';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-blue-600'
    }`;

  const dashboardPath = getDashboardPathByRole(user?.role);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Career<span className="text-blue-600">Bridge</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={navLinkClass}>
            Find Jobs
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          {isAuthenticated && user?.role === 'jobseeker' && (
            <>
              <NavLink to="/my-applications" className={navLinkClass}>
                My Applications
              </NavLink>
              <NavLink to="/saved-jobs" className={navLinkClass}>
                Saved Jobs
              </NavLink>
            </>
          )}
          {isAuthenticated && user?.role === 'recruiter' && (
            <NavLink to="/post-job" className={navLinkClass}>
              Post a Job
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn-secondary px-4 py-2">
                Log In
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2">
                Sign Up
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                {user?.profileImage ? (
                  <img
                    src={getAssetUrl(user.profileImage)}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-slate-500" />
                )}
                <span className="max-w-[110px] truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/jobs" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Find Jobs
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Contact
            </NavLink>

            {isAuthenticated ? (
              <>
                <hr className="border-slate-200" />
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                {user?.role === 'jobseeker' && (
                  <>
                    <Link
                      to="/my-applications"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-slate-700"
                    >
                      <FileText className="h-4 w-4" />
                      My Applications
                    </Link>
                    <Link
                      to="/saved-jobs"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-slate-700"
                    >
                      <Bookmark className="h-4 w-4" />
                      Saved Jobs
                    </Link>
                  </>
                )}
                {user?.role === 'recruiter' && (
                  <Link
                    to="/post-job"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-700"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Post a Job
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <User className="h-4 w-4" />
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 text-left text-sm font-medium text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
