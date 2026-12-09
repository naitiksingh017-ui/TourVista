import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Compass,
  TrendingUp,
  ShieldCheck,
  Map,
  CalendarCheck,
  ArrowRight,
  Sparkles,
  Users,
  Globe,
  Star,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';

const CATEGORIES = ['All', 'Cultural', 'Beach', 'Mountain', 'Heritage', 'Adventure'];

export default function HomePage() {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [destRes, analyticsRes] = await Promise.all([
          api.get('/destinations?sort=popular'),
          api.get('/analytics/overview?year=2026'),
        ]);
        if (!active) return;
        setDestinations(destRes.data.destinations || []);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    navigate(`/destinations?${params.toString()}`);
  };

  const visibleDestinations =
    selectedCategory === 'All'
      ? destinations.slice(0, 6)
      : destinations.filter((d) => d.category === selectedCategory).slice(0, 6);

  const kpis = analytics?.kpis;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0A3642] text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="TourVista panoramic travel coastline"
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A3642]/95 via-[#0F4C5C]/85 to-[#0A3642]/70" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#F4A261] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SMART TOURISM & TRAVEL MANAGEMENT SYSTEM</span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Destinations, Explore Experiences,{' '}
              <span className="text-[#F4A261]">Travel Smarter.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-200 sm:text-lg">
              Plan unforgettable journeys backed by curated local travel guides, verified stays,
              seamless transit options, booking management, and live global tourism intelligence.
            </p>

            {/* Smart Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-white p-2.5 shadow-xl sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destinations, countries, or experiences (e.g. Kyoto, Alps, Heritage)..."
                  className="w-full bg-transparent py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 border-t border-stone-100 pt-2 sm:border-t-0 sm:border-l sm:pl-3 sm:pt-0">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Category filter"
                  className="rounded-xl bg-stone-100 px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E36414] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c8550e]"
                >
                  <span>Explore</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Live KPI Strip */}
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs text-stone-300">
                  <Globe className="h-4 w-4 text-[#F4A261]" />
                  <span>Curated Destinations</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {kpis ? kpis.totalDestinations : 8}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs text-stone-300">
                  <Users className="h-4 w-4 text-[#2A9D8F]" />
                  <span>Recorded Visitors</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {kpis
                    ? `${Math.round(kpis.totalRecordedVisitors / 1000).toLocaleString()}k+`
                    : '1.6M+'}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs text-stone-300">
                  <Star className="h-4 w-4 text-amber-400" />
                  <span>Satisfaction Index</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {kpis ? `${kpis.avgSatisfactionIndex}%` : '94.5%'}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs text-stone-300">
                  <TrendingUp className="h-4 w-4 text-[#F4A261]" />
                  <span>Avg Stay Duration</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-white">
                  {kpis ? `${kpis.avgStayDays} days` : '5.4 days'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured & Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#E36414]">
              Curated Collection
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C]">
              Popular Tourist Destinations
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-[#0F4C5C] text-white shadow-xs'
                    : 'border border-stone-200 bg-white text-slate-600 hover:border-[#0F4C5C]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-stone-200/70" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDestinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 rounded-xl border border-[#0F4C5C] px-6 py-3 text-sm font-semibold text-[#0F4C5C] transition hover:bg-[#0F4C5C] hover:text-white"
          >
            <span>View All Destinations & Filters</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Tourism Trends Live Preview */}
      <section className="border-y border-stone-200/80 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <p className="text-xs font-bold uppercase tracking-widest text-[#2A9D8F]">
                Data-Driven Travel Planning
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C]">
                Discover Seasonal Tourism Trends
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                TourVista continuously collects and processes domestic and international visitor
                telemetry, seasonal occupancy rates, and traveler satisfaction scores—helping you
                avoid peak congestion and pick the optimal window for every trip.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#0F4C5C]/10 p-2 text-[#0F4C5C]">
                    <Map className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Complete Travel Guides</h4>
                    <p className="text-xs text-slate-500">
                      Insider timing, local cuisine, packing checklists, and safety tips.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#E36414]/10 p-2 text-[#E36414]">
                    <CalendarCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Instant Booking Requests</h4>
                    <p className="text-xs text-slate-500">
                      Compare stays & transit, estimate total costs, and track request status.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#2A9D8F]/10 p-2 text-[#2A9D8F]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Verified Community Feedback</h4>
                    <p className="text-xs text-slate-500">
                      Real traveler reviews and ratings dynamically adjust destination scores.
                    </p>
                  </div>
                </div>
              </div>

              <Link
                to="/trends"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A3642]"
              >
                <Compass className="h-4 w-4 text-[#F4A261]" />
                <span>Open Full Analytics Dashboard</span>
              </Link>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5 shadow-xs lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Monthly Visitor Flow (2026 Telemetry)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Domestic vs. International arrivals across tracked destinations
                  </p>
                </div>
                <span className="rounded-full bg-[#2A9D8F]/15 px-3 py-1 text-xs font-semibold text-[#2A9D8F]">
                  Live MongoDB Aggregation
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.monthlyTrends || []}>
                    <defs>
                      <linearGradient id="intlGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F4C5C" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0F4C5C" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="domGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E36414" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#E36414" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                    />
                    <Tooltip
                      formatter={(val) => Number(val).toLocaleString()}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="internationalVisitors"
                      name="International Visitors"
                      stroke="#0F4C5C"
                      strokeWidth={2.5}
                      fill="url(#intlGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="domesticVisitors"
                      name="Domestic Visitors"
                      stroke="#E36414"
                      strokeWidth={2}
                      fill="url(#domGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
