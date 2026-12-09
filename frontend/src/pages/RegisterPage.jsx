import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, User, Mail, Lock, Globe2, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PREFERENCE_OPTIONS = ['Cultural', 'Beach', 'Mountain', 'Heritage', 'Adventure', 'City'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    country: 'United States',
    travelPreferences: ['Cultural', 'Beach'],
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const togglePref = (pref) => {
    setForm((prev) => {
      const exists = prev.travelPreferences.includes(pref);
      return {
        ...prev,
        travelPreferences: exists
          ? prev.travelPreferences.filter((p) => p !== pref)
          : [...prev.travelPreferences, pref],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register(form);
      navigate('/destinations', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-3xl items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-3xl border border-stone-200 bg-white p-8 shadow-lg sm:p-10">
        <div className="flex items-center gap-2 text-[#0F4C5C]">
          <Compass className="h-6 w-6 text-[#E36414]" />
          <span className="text-xs font-bold uppercase tracking-widest">Join TourVista</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#0F4C5C]">
          Create Your Traveler Account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Save travel preferences, submit booking requests, and contribute destination reviews.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5">
                <User className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Alex Rivera"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Email Address
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="alex@example.com"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Password</label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min 6 characters"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5">
                <Phone className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+1-555-0199"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Country</label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2.5">
                <Globe2 className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Travel Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {PREFERENCE_OPTIONS.map((pref) => {
                const active = form.travelPreferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => togglePref(pref)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#0F4C5C] text-white'
                        : 'border border-stone-200 bg-[#FAF9F6] text-slate-600'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#E36414] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#c8550e] disabled:opacity-50"
          >
            {submitting ? 'Creating Account...' : 'Register & Start Exploring'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0F4C5C] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
