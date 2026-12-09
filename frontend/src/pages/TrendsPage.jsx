import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  DollarSign,
  Smile,
  Clock,
  ArrowUpRight,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const PIE_COLORS = ['#0F4C5C', '#E36414', '#2A9D8F', '#F4A261', '#6366F1', '#EC4899'];

export default function TrendsPage() {
  const [data, setData] = useState(null);
  const [year, setYear] = useState('2026');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadTrends() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (year !== 'All') params.set('year', year);
        if (category !== 'All') params.set('category', category);
        const res = await api.get(`/analytics/overview?${params.toString()}`);
        if (active) setData(res.data);
      } catch (err) {
        console.error('Failed to load tourism trends:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadTrends();
    return () => {
      active = false;
    };
  }, [year, category]);

  if (loading && !data) return <LoadingSpinner label="Aggregating global tourism telemetry..." />;

  const kpis = data?.kpis || {};
  const categories = ['All', 'Cultural', 'Beach', 'Mountain', 'Heritage', 'Adventure'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2A9D8F]">
            Tourism Intelligence & Data Visualization
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C] sm:text-4xl">
            Global Tourism Trends & Insights
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Interactive analysis of visitor arrivals, tourism revenue, seasonal demand, and
            destination satisfaction collected in TourVista’s MongoDB analytics pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Filter Year"
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700"
          >
            <option value="2026">Year: 2026</option>
            <option value="2025">Year: 2025</option>
            <option value="All">All Years</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter Category"
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Recorded Visitors</span>
            <Users className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0F4C5C]">
            {(kpis.totalRecordedVisitors || 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {(kpis.totalInternationalVisitors || 0).toLocaleString()} international ·{' '}
            {(kpis.totalDomesticVisitors || 0).toLocaleString()} domestic
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Estimated Tourism Revenue</span>
            <DollarSign className="h-4 w-4 text-[#E36414]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">
            ${Math.round((kpis.totalTourismRevenueUSD || 0) / 1000000).toLocaleString()}M
          </p>
          <p className="mt-1 text-xs text-slate-500">
            From {kpis.recordsAnalyzed || 0} processed telemetry records
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Visitor Satisfaction Index</span>
            <Smile className="h-4 w-4 text-[#2A9D8F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2A9D8F]">
            {kpis.avgSatisfactionIndex || 0} / 100
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {kpis.totalReviews || 0} published traveler reviews
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Average Trip Stay</span>
            <Clock className="h-4 w-4 text-[#F4A261]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">
            {kpis.avgStayDays || 0} days
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {kpis.totalBookings || 0} platform booking requests
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Monthly Arrivals */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                Monthly Arrival Volume
              </h2>
              <p className="text-xs text-slate-500">
                Domestic vs. International visitor seasonality
              </p>
            </div>
            <TrendingUp className="h-5 w-5 text-[#2A9D8F]" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="internationalVisitors"
                  name="International"
                  stroke="#0F4C5C"
                  fill="#0F4C5C"
                  fillOpacity={0.22}
                />
                <Area
                  type="monotone"
                  dataKey="domesticVisitors"
                  name="Domestic"
                  stroke="#E36414"
                  fill="#E36414"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Revenue ($K) */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                Monthly Tourism Revenue ($ Thousands)
              </h2>
              <p className="text-xs text-slate-500">
                Aggregated hospitality & transit economic impact
              </p>
            </div>
            <BarChart2 className="h-5 w-5 text-[#E36414]" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `$${Math.round(v / 1000)}M`}
                />
                <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}k`} />
                <Bar
                  dataKey="revenueK"
                  name="Revenue ($K)"
                  fill="#2A9D8F"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
            Monthly Footfall by Experience Category
          </h2>
          <p className="text-xs text-slate-500">
            Share of traveler demand across tourism segments
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.categoryBreakdown || []}
                  dataKey="monthlyVisitors"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={98}
                  paddingAngle={3}
                  label={({ category: cat, percent }) =>
                    `${cat} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {(data?.categoryBreakdown || []).map((entry, idx) => (
                    <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} monthly visits`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Performance */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
            Regional Popularity & Daily Cost Benchmark
          </h2>
          <p className="text-xs text-slate-500">
            Monthly visitor volume by global region
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.regionalPerformance || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="region"
                  width={80}
                  tick={{ fontSize: 12, fill: '#334155' }}
                />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString()} visits/mo`} />
                <Bar
                  dataKey="monthlyVisitors"
                  name="Monthly Visitors"
                  fill="#0F4C5C"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Trending Destinations Table */}
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
              Top Trending Destinations Leaderboard
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by popularity index, verified ratings, and monthly arrivals
            </p>
          </div>
          <Link
            to="/destinations"
            className="text-xs font-semibold text-[#E36414] hover:underline"
          >
            Explore All →
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Destination</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Popularity</th>
                <th className="py-3 pr-4">Monthly Visitors</th>
                <th className="py-3 pr-4">Avg Cost/Day</th>
                <th className="py-3 pr-4">Rating</th>
                <th className="py-3 text-right">Guide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {(data?.topDestinations || []).map((dest) => (
                <tr key={dest.id} className="hover:bg-stone-50/70">
                  <td className="py-3 pr-4 font-semibold text-slate-800">
                    {dest.name}{' '}
                    <span className="text-xs font-normal text-slate-500">({dest.country})</span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#0F4C5C]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F4C5C]">
                      {dest.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-stone-200">
                        <div
                          className="h-full rounded-full bg-[#2A9D8F]"
                          style={{ width: `${dest.popularityScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold">{dest.popularityScore}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">
                    {Number(dest.visitorCountMonthly).toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-700">
                    ${dest.averageCostPerDay}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-amber-600">★ {dest.rating}</td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white transition"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
