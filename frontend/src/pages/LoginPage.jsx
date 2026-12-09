import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'admin' && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center px-4 py-12 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg md:grid-cols-5">
        <div className="flex flex-col justify-between bg-[#0F4C5C] p-8 text-white md:col-span-2">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-6 w-6 text-[#F4A261]" />
              <span className="font-display text-2xl font-bold">TourVista</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-stone-200">
              “Discover Destinations, Explore Experiences, Travel Smarter.”
            </p>
            <p className="mt-4 text-xs leading-relaxed text-stone-300">
              Sign in to submit trip booking requests, track reservation status, write verified
              destination reviews, or manage tourism intelligence as an administrator.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quick Demo Credentials</span>
            </div>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => fillDemo('traveler@tourvista.com', 'Travel@123')}
                className="w-full rounded-xl bg-white/15 px-3 py-2 text-left text-xs transition hover:bg-white/25"
              >
                <p className="font-bold text-white">Demo Traveler Account</p>
                <p className="text-stone-300">traveler@tourvista.com / Travel@123</p>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@tourvista.com', 'Admin@123')}
                className="w-full rounded-xl bg-[#E36414]/30 px-3 py-2 text-left text-xs transition hover:bg-[#E36414]/50"
              >
                <p className="font-bold text-white">Demo Admin Dashboard</p>
                <p className="text-stone-200">admin@tourvista.com / Admin@123</p>
              </button>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 md:col-span-3">
          <h1 className="font-display text-3xl font-bold text-[#0F4C5C]">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enter your credentials to access your TourVista workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Email Address
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5">
                <Mail className="h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Password
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5">
                <Lock className="h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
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
              className="w-full rounded-xl bg-[#0F4C5C] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0A3642] disabled:opacity-50"
            >
              {submitting ? 'Signing In...' : 'Sign In to TourVista'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to TourVista?{' '}
            <Link to="/register" className="font-bold text-[#E36414] hover:underline">
              Create a traveler account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
