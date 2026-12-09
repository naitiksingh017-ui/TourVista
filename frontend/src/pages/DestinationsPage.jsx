import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../services/api';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['All', 'Cultural', 'Beach', 'Mountain', 'Heritage', 'Adventure', 'City', 'Wildlife'];
const REGIONS = ['All', 'Asia', 'Europe', 'Americas', 'Africa', 'Oceania', 'Middle East'];

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [region, setRegion] = useState('All');
  const [maxCost, setMaxCost] = useState(350);
  const [sort, setSort] = useState('popular');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category !== 'All') params.set('category', category);
        if (region !== 'All') params.set('region', region);
        params.set('maxCost', String(maxCost));
        params.set('sort', sort);

        const { data } = await api.get(`/destinations?${params.toString()}`);
        if (active) setDestinations(data.destinations || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, region, maxCost, sort]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setRegion('All');
    setMaxCost(350);
    setSort('popular');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E36414]">
            Destination Explorer
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C] sm:text-4xl">
            Explore Global Destinations
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Filter by experience category, region, daily budget, and traveler popularity.
          </p>
        </div>

        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-stone-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-500">
              Search Destination or Country
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g., Kyoto, Greece, Mountain, Heritage..."
                className="w-full bg-transparent text-sm text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Region</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-800 focus:outline-none"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Regions' : r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm text-slate-800 focus:outline-none"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="visitors">Most Monthly Visitors</option>
              <option value="costAsc">Lowest Daily Cost</option>
              <option value="costDesc">Highest Daily Cost</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <SlidersHorizontal className="mr-1 h-4 w-4 text-slate-400" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#0F4C5C] text-white'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-xs font-semibold text-slate-600">
              Max Daily Budget: <strong className="text-[#0F4C5C]">${maxCost}</strong>
            </span>
            <input
              type="range"
              min="50"
              max="350"
              step="10"
              value={maxCost}
              onChange={(e) => setMaxCost(Number(e.target.value))}
              className="w-36 accent-[#E36414]"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Searching TourVista destinations..." />
      ) : destinations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">No matching destinations found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try increasing your daily budget slider or clearing category filters.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[#0F4C5C] px-5 py-2 text-sm font-semibold text-white"
          >
            Show All Destinations
          </button>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Showing {destinations.length} destination{destinations.length === 1 ? '' : 's'}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
