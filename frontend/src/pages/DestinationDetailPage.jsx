import { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  Calendar,
  Users,
  DollarSign,
  BedDouble,
  Train,
  Compass,
  CheckCircle2,
  ShieldAlert,
  Utensils,
  Luggage,
  MessageSquarePlus,
  ArrowLeft,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TIER_MULTIPLIER = { Budget: 0.8, Standard: 1.0, Luxury: 1.65, Custom: 1.25 };

export default function DestinationDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [destination, setDestination] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking state
  const today = new Date();
  const defaultIn = new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);
  const defaultOut = new Date(today.getTime() + 19 * 86400000).toISOString().slice(0, 10);

  const [bookingForm, setBookingForm] = useState({
    checkInDate: defaultIn,
    checkOutDate: defaultOut,
    adults: 2,
    children: 0,
    packageTier: 'Standard',
    accommodationChoice: '',
    transportChoice: '',
    specialRequests: '',
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState('');

  // Review state
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: '',
    comment: '',
    travelType: 'Couple',
    visitDate: new Date().toISOString().slice(0, 7),
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchDetail() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/destinations/${idOrSlug}`);
        if (!active) return;
        setDestination(data.destination);
        setReviews(data.reviews || []);
        setBookingForm((prev) => ({
          ...prev,
          accommodationChoice: data.destination.accommodations?.[0]?.name || 'Curated Partner Stay',
          transportChoice: data.destination.transportOptions?.[0]?.mode || 'Private Transfer',
        }));
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchDetail();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const estimatedSummary = useMemo(() => {
    if (!destination) return { nights: 5, total: 0 };
    const start = new Date(bookingForm.checkInDate);
    const end = new Date(bookingForm.checkOutDate);
    const nights =
      !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start
        ? Math.round((end - start) / 86400000)
        : 1;
    const guestFactor = Number(bookingForm.adults || 1) + Number(bookingForm.children || 0) * 0.5;
    const mult = TIER_MULTIPLIER[bookingForm.packageTier] || 1;
    const total = Math.round(destination.averageCostPerDay * nights * guestFactor * mult);
    return { nights, total };
  }, [destination, bookingForm]);

  const monthlyChartData = useMemo(() => {
    if (!destination?.monthlyTrends) return [];
    return MONTHS.map((m, idx) => ({
      month: m,
      demandIndex: destination.monthlyTrends[idx] ?? 70,
    }));
  }, [destination]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/destinations/${idOrSlug}` } });
      return;
    }

    setBookingSubmitting(true);
    setBookingError('');
    setBookingSuccess(null);
    try {
      const { data } = await api.post('/bookings', {
        destinationId: destination._id,
        travelerName: user.name,
        travelerEmail: user.email,
        travelerPhone: user.phone,
        checkInDate: bookingForm.checkInDate,
        checkOutDate: bookingForm.checkOutDate,
        guests: {
          adults: Number(bookingForm.adults),
          children: Number(bookingForm.children),
        },
        packageTier: bookingForm.packageTier,
        accommodationChoice: bookingForm.accommodationChoice,
        transportChoice: bookingForm.transportChoice,
        specialRequests: bookingForm.specialRequests,
      });
      setBookingSuccess(data.booking);
      setBookingForm((prev) => ({ ...prev, specialRequests: '' }));
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewMessage('');
    try {
      const { data } = await api.post('/reviews', {
        destinationId: destination._id,
        ...reviewForm,
      });
      setReviews((prev) => [data.review, ...prev]);
      setReviewForm({
        rating: 5,
        title: '',
        comment: '',
        travelType: 'Couple',
        visitDate: new Date().toISOString().slice(0, 7),
      });
      setReviewMessage('Thank you! Your visitor feedback has been published.');
    } catch (err) {
      setReviewMessage(err.message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading destination intelligence..." />;
  if (error || !destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-rose-700">{error || 'Destination not found'}</p>
        <Link
          to="/destinations"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Destinations
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Trends' },
    { id: 'guide', label: 'Travel Guide' },
    { id: 'accommodations', label: `Accommodations (${destination.accommodations?.length || 0})` },
    { id: 'transport', label: `Transport (${destination.transportOptions?.length || 0})` },
    { id: 'reviews', label: `Reviews (${reviews.length})` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/destinations"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#0F4C5C]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Explore Destinations
      </Link>

      {/* Hero Banner */}
      <div className="relative mt-4 overflow-hidden rounded-3xl bg-slate-900 shadow-md">
        <img
          src={destination.images?.[0] || '/images/hero.jpg'}
          alt={destination.name}
          className="h-72 w-full object-cover opacity-85 sm:h-96"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/35 to-transparent" />

        <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#E36414] px-3 py-1 text-xs font-bold uppercase tracking-wide">
                {destination.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                <MapPin className="h-3.5 w-3.5 text-[#F4A261]" />
                {destination.country} · {destination.region}
              </span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl lg:text-5xl">
              {destination.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-stone-200 sm:text-base">
              {destination.tagline}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 text-white backdrop-blur-md">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
            <div>
              <p className="text-xl font-bold leading-none">{Number(destination.rating).toFixed(1)}</p>
              <p className="text-[11px] text-stone-200">{reviews.length} verified reviews</p>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <DollarSign className="h-4 w-4 text-[#E36414]" />
            <span>Avg Daily Cost</span>
          </div>
          <p className="mt-1 text-lg font-bold text-[#0F4C5C]">${destination.averageCostPerDay} / day</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Calendar className="h-4 w-4 text-[#2A9D8F]" />
            <span>Best Time to Visit</span>
          </div>
          <p className="mt-1 text-sm font-bold text-slate-800">{destination.bestTimeToVisit}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-[#0F4C5C]" />
            <span>Monthly Footfall</span>
          </div>
          <p className="mt-1 text-lg font-bold text-slate-800">
            {Number(destination.visitorCountMonthly).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Compass className="h-4 w-4 text-[#E36414]" />
            <span>Popularity Score</span>
          </div>
          <p className="mt-1 text-lg font-bold text-slate-800">{destination.popularityScore} / 100</p>
        </div>
      </div>

      {/* Main Content Grid + Sticky Booking Form */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Tab Switcher */}
          <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-[#0F4C5C] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="mt-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-stone-200 bg-white p-6">
                  <h2 className="font-display text-2xl font-bold text-[#0F4C5C]">
                    About {destination.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {destination.description}
                  </p>

                  <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-slate-500">
                    Signature Experiences & Highlights
                  </h3>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {destination.highlights?.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 rounded-xl bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2A9D8F]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Seasonal Demand Chart */}
                <div className="rounded-2xl border border-stone-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">
                        Annual Seasonal Demand Index (0–100)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Compare peak vs. shoulder months before picking your dates
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748B' }} />
                        <Tooltip
                          contentStyle={{ borderRadius: '10px', fontSize: '12px' }}
                        />
                        <Bar
                          dataKey="demandIndex"
                          name="Visitor Demand Index"
                          fill="#0F4C5C"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'guide' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-stone-200 bg-white p-6">
                  <h2 className="font-display text-2xl font-bold text-[#0F4C5C]">
                    Smart Travel Guide
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {destination.travelGuide?.overview}
                  </p>

                  <h3 className="mt-6 text-sm font-bold text-slate-800">Insider Tips</h3>
                  <ul className="mt-2.5 space-y-2">
                    {destination.travelGuide?.tips?.map((tip) => (
                      <li key={tip} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E36414]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-stone-200 bg-white p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F4C5C]">
                      <Utensils className="h-4 w-4 text-[#E36414]" />
                      <span>Local Cuisine to Try</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {destination.travelGuide?.localCuisine?.map((food) => (
                        <span
                          key={food}
                          className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 border border-amber-200/70"
                        >
                          {food}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F4C5C]">
                      <Luggage className="h-4 w-4 text-[#2A9D8F]" />
                      <span>Smart Packing Checklist</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      {destination.travelGuide?.packingList?.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#2A9D8F]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {destination.travelGuide?.safetyNotes && (
                  <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#E36414]" />
                    <div>
                      <p className="font-bold">Traveler Safety & Advisory</p>
                      <p className="mt-0.5 text-xs leading-relaxed">
                        {destination.travelGuide.safetyNotes}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'accommodations' && (
              <div className="space-y-4">
                {destination.accommodations?.map((stay) => (
                  <div
                    key={stay._id || stay.name}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-[#0F4C5C]" />
                        <span className="rounded-full bg-[#0F4C5C]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F4C5C]">
                          {stay.type}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {stay.rating}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-slate-800">{stay.name}</h3>
                      <p className="text-xs text-slate-500">{stay.distanceFromCenter}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {stay.amenities?.map((am) => (
                          <span
                            key={am}
                            className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-row items-center justify-between gap-3 border-t border-stone-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <div className="text-right">
                        <p className="text-xl font-bold text-[#0F4C5C]">${stay.pricePerNight}</p>
                        <p className="text-[11px] text-slate-500">per night</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setBookingForm((prev) => ({ ...prev, accommodationChoice: stay.name }))
                        }
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                          bookingForm.accommodationChoice === stay.name
                            ? 'bg-[#2A9D8F] text-white'
                            : 'border border-[#0F4C5C] text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white'
                        }`}
                      >
                        {bookingForm.accommodationChoice === stay.name
                          ? 'Selected in Booking'
                          : 'Select Stay'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'transport' && (
              <div className="space-y-4">
                {destination.transportOptions?.map((tr) => (
                  <div
                    key={tr._id || tr.provider}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Train className="h-4 w-4 text-[#E36414]" />
                        <span className="rounded-full bg-[#E36414]/10 px-2.5 py-0.5 text-xs font-semibold text-[#E36414]">
                          {tr.mode}
                        </span>
                        <span className="text-xs font-medium text-slate-500">{tr.duration}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-slate-800">{tr.provider}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{tr.notes}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="text-lg font-bold text-[#0F4C5C]">~${tr.estimatedCost}</p>
                      <button
                        type="button"
                        onClick={() =>
                          setBookingForm((prev) => ({
                            ...prev,
                            transportChoice: `${tr.mode} (${tr.provider})`,
                          }))
                        }
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                          bookingForm.transportChoice.includes(tr.provider) ||
                          bookingForm.transportChoice === tr.mode
                            ? 'bg-[#2A9D8F] text-white'
                            : 'border border-[#0F4C5C] text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white'
                        }`}
                      >
                        Select Option
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Submit Feedback Box */}
                <div className="rounded-2xl border border-stone-200 bg-white p-6">
                  <div className="flex items-center gap-2">
                    <MessageSquarePlus className="h-5 w-5 text-[#E36414]" />
                    <h3 className="text-lg font-bold text-[#0F4C5C]">
                      Share Visitor Feedback & Rating
                    </h3>
                  </div>

                  {!isAuthenticated ? (
                    <p className="mt-3 text-sm text-slate-600">
                      Please{' '}
                      <Link to="/login" className="font-semibold text-[#0F4C5C] underline">
                        sign in
                      </Link>{' '}
                      to rate {destination.name} and help fellow travelers.
                    </p>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="mt-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-600">
                            Rating (1–5)
                          </label>
                          <select
                            value={reviewForm.rating}
                            onChange={(e) =>
                              setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))
                            }
                            className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                          >
                            <option value={5}>5 ★ — Extraordinary</option>
                            <option value={4.5}>4.5 ★ — Excellent</option>
                            <option value={4}>4 ★ — Very Good</option>
                            <option value={3}>3 ★ — Average</option>
                            <option value={2}>2 ★ — Below Expectations</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-600">
                            Travel Style
                          </label>
                          <select
                            value={reviewForm.travelType}
                            onChange={(e) =>
                              setReviewForm((p) => ({ ...p, travelType: e.target.value }))
                            }
                            className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                          >
                            <option value="Couple">Couple</option>
                            <option value="Family">Family</option>
                            <option value="Solo">Solo</option>
                            <option value="Friends">Friends</option>
                            <option value="Business">Business</option>
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-600">
                            Month Visited
                          </label>
                          <input
                            type="month"
                            value={reviewForm.visitDate}
                            onChange={(e) =>
                              setReviewForm((p) => ({ ...p, visitDate: e.target.value }))
                            }
                            className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                          />
                        </div>
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Summarize your trip in a headline..."
                        value={reviewForm.title}
                        onChange={(e) => setReviewForm((p) => ({ ...p, title: e.target.value }))}
                        className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-sm"
                      />
                      <textarea
                        rows={3}
                        required
                        placeholder="Share what stood out, tips on timing, accommodations, or food..."
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                        className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-sm"
                      />
                      {reviewMessage && (
                        <p className="text-xs font-semibold text-[#2A9D8F]">{reviewMessage}</p>
                      )}
                      <button
                        type="submit"
                        disabled={reviewSubmitting}
                        className="rounded-xl bg-[#0F4C5C] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0A3642] disabled:opacity-50"
                      >
                        {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Review List */}
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="rounded-2xl border border-stone-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800">
                              {rev.user?.name || 'Verified Traveler'}
                            </span>
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-slate-600">
                              {rev.travelType}
                            </span>
                            <span className="text-xs text-slate-400">Visited {rev.visitDate}</span>
                          </div>
                          <h4 className="mt-1 text-sm font-bold text-[#0F4C5C]">{rev.title}</h4>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Travel & Booking Request Panel */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E36414]">
              Smart Trip Planner
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0F4C5C]">
              Request a Booking
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Submit your itinerary request—track approval and confirmations in My Bookings.
            </p>

            {bookingSuccess ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-bold">Booking Request Submitted!</p>
                <p className="mt-1 text-xs">
                  Reference: <strong className="font-mono">{bookingSuccess.bookingReference}</strong>
                </p>
                <p className="mt-1 text-xs">
                  Estimated Total: <strong>${bookingSuccess.estimatedTotal.toLocaleString()}</strong>
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    to="/my-bookings"
                    className="rounded-lg bg-[#0F4C5C] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    View My Bookings
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBookingSuccess(null)}
                    className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-semibold"
                  >
                    New Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Check-in
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingForm.checkInDate}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, checkInDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Check-out
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingForm.checkOutDate}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, checkOutDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Adults</label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={bookingForm.adults}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, adults: Number(e.target.value) }))
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Children
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={bookingForm.children}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, children: Number(e.target.value) }))
                      }
                      className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Package Tier
                  </label>
                  <select
                    value={bookingForm.packageTier}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, packageTier: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    <option value="Budget">Budget Smart (0.8x)</option>
                    <option value="Standard">Standard Curated (1.0x)</option>
                    <option value="Custom">Custom Guided (1.25x)</option>
                    <option value="Luxury">Luxury Concierge (1.65x)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Preferred Stay
                  </label>
                  <select
                    value={bookingForm.accommodationChoice}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, accommodationChoice: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    {destination.accommodations?.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name} (${a.pricePerNight}/nt)
                      </option>
                    ))}
                    <option value="Flexible Partner Stay">Flexible Partner Stay</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Preferred Transport
                  </label>
                  <select
                    value={bookingForm.transportChoice}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, transportChoice: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    {destination.transportOptions?.map((t) => (
                      <option key={t.provider} value={`${t.mode} (${t.provider})`}>
                        {t.mode} — {t.provider}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Special Requests
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Dietary needs, room view, guided tours..."
                    value={bookingForm.specialRequests}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, specialRequests: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs"
                  />
                </div>

                {/* Live Estimate */}
                <div className="rounded-xl bg-[#0F4C5C]/5 p-3.5 text-sm">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Duration</span>
                    <span className="font-semibold">{estimatedSummary.nights} nights</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between border-t border-stone-200/80 pt-2">
                    <span className="font-semibold text-slate-700">Estimated Total</span>
                    <span className="text-xl font-bold text-[#0F4C5C]">
                      ${estimatedSummary.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {bookingError && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full rounded-xl bg-[#E36414] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#c8550e] disabled:opacity-50"
                >
                  {isAuthenticated
                    ? bookingSubmitting
                      ? 'Submitting Request...'
                      : 'Submit Booking Request'
                    : 'Sign In to Request Booking'}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
