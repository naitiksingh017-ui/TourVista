import { Link } from 'react-router-dom';
import { Compass, Database, BarChart3, Globe2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#0A3642] text-stone-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Compass className="h-5 w-5 text-[#F4A261]" />
              </div>
              <span className="font-display text-xl font-bold text-white">TourVista</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300">
              “Discover Destinations, Explore Experiences, Travel Smarter.”
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-stone-400">
              Full-stack MERN Smart Tourism & Travel Management System integrating destination intelligence,
              travel guides, booking workflows, visitor feedback, and real-time tourism data analytics.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/destinations" className="text-stone-300 hover:text-white transition">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link to="/trends" className="text-stone-300 hover:text-white transition">
                  Tourism Trends & Charts
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="text-stone-300 hover:text-white transition">
                  Traveler Bookings
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-stone-300 hover:text-white transition">
                  Admin Command Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Architecture
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-stone-300">
              <li className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-[#2A9D8F]" />
                MongoDB & Mongoose Schemas
              </li>
              <li className="flex items-center gap-2">
                <Globe2 className="h-3.5 w-3.5 text-[#2A9D8F]" />
                Express & Node REST API + JWT
              </li>
              <li className="flex items-center gap-2">
                <BarChart3 className="h-3.5 w-3.5 text-[#2A9D8F]" />
                React 19 + Recharts Analytics
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-stone-400 sm:flex-row">
          <p>© {new Date().getFullYear()} TourVista Smart Tourism & Travel Management System.</p>
          <p>Built with MongoDB, Express, React & Node.js</p>
        </div>
      </div>
    </footer>
  );
}
