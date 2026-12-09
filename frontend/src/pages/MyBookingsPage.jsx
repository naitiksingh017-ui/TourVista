import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, BedDouble, Train, XCircle, Compass } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-sky-50 text-sky-800 border-sky-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'Cancelled' } : b))
      );
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your travel booking history..." />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E36414]">
            Traveler Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C]">
            My Booking Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track upcoming itineraries, package selections, and approval status.
          </p>
        </div>

        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A3642]"
        >
          <Compass className="h-4 w-4 text-[#F4A261]" />
          Plan Another Trip
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      )}

      {bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-800">No booking requests yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Explore TourVista destinations and submit your first travel request!
          </p>
          <Link
            to="/destinations"
            className="mt-4 inline-block rounded-xl bg-[#E36414] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Destinations
          </Link>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-col justify-between gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs md:flex-row md:items-center"
            >
              <div className="flex items-start gap-4">
                <img
                  src={b.destination?.images?.[0] || '/images/hero.jpg'}
                  alt={b.destination?.name}
                  className="hidden h-24 w-28 shrink-0 rounded-xl object-cover sm:block"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {b.bookingReference}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        STATUS_STYLES[b.status] || STATUS_STYLES.Pending
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                      {b.packageTier} Tier
                    </span>
                  </div>

                  <Link
                    to={`/destinations/${b.destination?.slug || ''}`}
                    className="mt-1.5 block font-display text-xl font-bold text-[#0F4C5C] hover:underline"
                  >
                    {b.destination?.name || 'Destination'}
                  </Link>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#E36414]" />
                      {b.destination?.country}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#2A9D8F]" />
                      {new Date(b.checkInDate).toLocaleDateString()} →{' '}
                      {new Date(b.checkOutDate).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                      {b.accommodationChoice}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Train className="h-3.5 w-3.5 text-slate-400" />
                      {b.transportChoice}
                    </span>
                  </div>

                  {b.adminNotes && (
                    <p className="mt-2 rounded-lg bg-[#FAF9F6] px-3 py-1.5 text-xs text-slate-600">
                      <strong>Coordinator Note:</strong> {b.adminNotes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-stone-100 pt-3 md:flex-col md:items-end md:border-t-0 md:pt-0">
                <div className="md:text-right">
                  <p className="text-xs text-slate-500">
                    {b.guests?.adults} adult(s)
                    {b.guests?.children > 0 ? `, ${b.guests.children} child(ren)` : ''}
                  </p>
                  <p className="text-xl font-extrabold text-[#0F4C5C]">
                    ${Number(b.estimatedTotal).toLocaleString()}
                  </p>
                </div>

                {(b.status === 'Pending' || b.status === 'Confirmed') && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
