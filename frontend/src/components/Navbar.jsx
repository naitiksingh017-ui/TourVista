import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  BarChart3,
  Briefcase,
  ShieldCheck,
  User,
  LogOut,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#0F4C5C]/10 text-[#0F4C5C] font-semibold'
        : 'text-slate-600 hover:text-[#0F4C5C] hover:bg-slate-100/80'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C5C] text-white shadow-sm transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5 text-[#F4A261]" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-[#0F4C5C]">
              TourVista
            </span>
            <p className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:block">
              SMART TOURISM PLATFORM
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/destinations" className={navLinkClass}>
            <MapPin className="h-4 w-4" />
            Explore
          </NavLink>
          <NavLink to="/trends" className={navLinkClass}>
            <BarChart3 className="h-4 w-4" />
            Trends
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              <Briefcase className="h-4 w-4" />
              Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4 text-[#E36414]" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-xs transition hover:border-[#0F4C5C]/40"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F4C5C] text-xs font-bold text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[115px] truncate">{user.name}</span>
                {isAdmin && (
                  <span className="rounded-full bg-[#E36414]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#E36414]">
                    Admin
                  </span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">Logout</span>
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-stone-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#0F4C5C] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0A3642]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white p-2 text-slate-700 lg:hidden"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/destinations" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              <MapPin className="h-4 w-4" />
              Explore Destinations
            </NavLink>
            <NavLink to="/trends" onClick={() => setMenuOpen(false)} className={navLinkClass}>
              <BarChart3 className="h-4 w-4" />
              Tourism Trends & Data
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/my-bookings" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  <Briefcase className="h-4 w-4" />
                  My Bookings
                </NavLink>
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  <User className="h-4 w-4" />
                  My Profile
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                <ShieldCheck className="h-4 w-4 text-[#E36414]" />
                Admin Dashboard
              </NavLink>
            )}

            <div className="mt-3 border-t border-stone-100 pt-3 flex flex-col gap-2">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.name})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-stone-200 px-4 py-2 text-center text-sm font-semibold text-slate-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-[#0F4C5C] px-4 py-2 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
