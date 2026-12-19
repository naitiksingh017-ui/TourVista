import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Briefcase,
  Database,
  Users,
  Download,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  X,
  Cloud,
  RefreshCw,
  FileCode2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const TABS = [
  { id: 'overview', label: 'Analytics Overview', icon: LayoutDashboard },
  { id: 'destinations', label: 'Destinations', icon: MapPin },
  { id: 'bookings', label: 'Bookings', icon: Briefcase },
  { id: 'records', label: 'Tourism Records', icon: Database },
  { id: 'visitors', label: 'Visitors & Reviews', icon: Users },
  { id: 'databricks', label: 'Databricks Sync', icon: Cloud },
];

const EMPTY_DEST_FORM = {
  name: '',
  country: '',
  region: 'Asia',
  category: 'Cultural',
  tagline: '',
  description: '',
  bestTimeToVisit: 'April – October',
  averageCostPerDay: 140,
  visitorCountMonthly: 35000,
  popularityScore: 88,
  featured: false,
  highlightsText: 'Historic Old Town, Scenic Viewpoint, Local Culinary Walk',
  guideOverview: '',
  imageUrl: '/images/kyoto.jpg',
};

const EMPTY_RECORD_FORM = {
  destination: '',
  year: 2026,
  month: 10,
  domesticVisitors: 18000,
  internationalVisitors: 32000,
  avgStayDays: 5.2,
  tourismRevenueUSD: 4250000,
  satisfactionIndex: 92.5,
  peakSeason: true,
  notes: '',
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [bannerMsg, setBannerMsg] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [records, setRecords] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Modals / forms
  const [showDestModal, setShowDestModal] = useState(false);
  const [editingDestId, setEditingDestId] = useState(null);
  const [destForm, setDestForm] = useState(EMPTY_DEST_FORM);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [recordForm, setRecordForm] = useState(EMPTY_RECORD_FORM);

  const [bookingFilter, setBookingFilter] = useState('All');
  const [databricksStatus, setDatabricksStatus] = useState(null);
  const [databricksBusy, setDatabricksBusy] = useState(false);
  const [databricksResult, setDatabricksResult] = useState('');

  const notify = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(''), 4000);
  };

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [anRes, destRes, bookRes, recRes, userRes, revRes, dbRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/destinations?sort=popular'),
        api.get('/bookings'),
        api.get('/tourism-records'),
        api.get('/users'),
        api.get('/reviews'),
        api.get('/databricks/status').catch(() => ({ data: null })),
      ]);
      setAnalytics(anRes.data);
      setDestinations(destRes.data.destinations || []);
      setBookings(bookRes.data.bookings || []);
      setRecords(recRes.data.records || []);
      setVisitors(userRes.data.visitors || []);
      setReviews(revRes.data.reviews || []);
      setDatabricksStatus(dbRes.data);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleExportCsv = async () => {
    try {
      const response = await api.get('/analytics/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tourvista-tourism-records.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify('Exported tourism records CSV.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportBundle = async () => {
    try {
      const response = await api.get('/analytics/export-bundle', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tourvista-databricks-bundle.json');
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify('Exported full TourVista JSON bundle for Google Drive / Databricks.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDownloadNotebook = async () => {
    try {
      const response = await api.get('/databricks/notebook', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tourvista_lakehouse_pipeline.py');
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify('Downloaded Databricks Lakehouse PySpark notebook.');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDatabricksTest = async () => {
    setDatabricksBusy(true);
    setDatabricksResult('');
    try {
      const { data } = await api.post('/databricks/test');
      setDatabricksResult(`Connected to Databricks SQL Warehouse (${data.state}).`);
    } catch (err) {
      setDatabricksResult(`Connection check: ${err.message}`);
    } finally {
      setDatabricksBusy(false);
    }
  };

  const handleDatabricksSync = async () => {
    setDatabricksBusy(true);
    setDatabricksResult('');
    try {
      const { data } = await api.post('/databricks/sync');
      setDatabricksResult(
        `Synced to ${data.namespace}: ${data.tables.bronze_destinations} destinations, ${data.tables.bronze_tourism_records} telemetry records, ${data.tables.bronze_bookings} bookings, ${data.tables.bronze_reviews} reviews.`
      );
      notify('Synced live TourVista tables to Databricks Delta Lake.');
    } catch (err) {
      setDatabricksResult(`Sync status: ${err.message}`);
    } finally {
      setDatabricksBusy(false);
    }
  };

  // Destination CRUD
  const openCreateDest = () => {
    setEditingDestId(null);
    setDestForm(EMPTY_DEST_FORM);
    setShowDestModal(true);
  };

  const openEditDest = (d) => {
    setEditingDestId(d._id);
    setDestForm({
      name: d.name,
      country: d.country,
      region: d.region,
      category: d.category,
      tagline: d.tagline,
      description: d.description,
      bestTimeToVisit: d.bestTimeToVisit,
      averageCostPerDay: d.averageCostPerDay,
      visitorCountMonthly: d.visitorCountMonthly,
      popularityScore: d.popularityScore,
      featured: Boolean(d.featured),
      highlightsText: (d.highlights || []).join(', '),
      guideOverview: d.travelGuide?.overview || '',
      imageUrl: d.images?.[0] || '/images/kyoto.jpg',
    });
    setShowDestModal(true);
  };

  const handleSaveDestination = async (e) => {
    e.preventDefault();
    const payload = {
      name: destForm.name,
      country: destForm.country,
      region: destForm.region,
      category: destForm.category,
      tagline: destForm.tagline,
      description: destForm.description,
      bestTimeToVisit: destForm.bestTimeToVisit,
      averageCostPerDay: Number(destForm.averageCostPerDay),
      visitorCountMonthly: Number(destForm.visitorCountMonthly),
      popularityScore: Number(destForm.popularityScore),
      featured: Boolean(destForm.featured),
      highlights: destForm.highlightsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: [destForm.imageUrl || '/images/kyoto.jpg'],
      travelGuide: {
        overview: destForm.guideOverview || destForm.description,
        tips: ['Arrive early at flagship landmarks', 'Carry local transit pass'],
        localCuisine: ['Regional Specialty Dish'],
        packingList: ['Comfortable walking shoes', 'Reusable bottle'],
        safetyNotes: 'Follow standard local travel advisories.',
      },
    };

    try {
      if (editingDestId) {
        await api.put(`/destinations/${editingDestId}`, payload);
        notify('Destination updated.');
      } else {
        await api.post('/destinations', payload);
        notify('New destination added.');
      }
      setShowDestModal(false);
      await loadAllAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteDestination = async (id, name) => {
    if (!window.confirm(`Delete destination "${name}"?`)) return;
    try {
      await api.delete(`/destinations/${id}`);
      notify(`Deleted "${name}".`);
      await loadAllAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Booking Status Update
  const handleBookingStatusChange = async (id, status, adminNotes) => {
    try {
      const { data } = await api.patch(`/bookings/${id}/status`, { status, adminNotes });
      setBookings((prev) => prev.map((b) => (b._id === id ? data.booking : b)));
      notify(`Booking ${data.booking.bookingReference} updated to ${status}.`);
    } catch (err) {
      alert(err.message);
    }
  };

  // Tourism Record CRUD
  const openCreateRecord = () => {
    setEditingRecordId(null);
    setRecordForm({
      ...EMPTY_RECORD_FORM,
      destination: destinations[0]?._id || '',
    });
    setShowRecordModal(true);
  };

  const openEditRecord = (r) => {
    setEditingRecordId(r._id);
    setRecordForm({
      destination: r.destination?._id || r.destination,
      year: r.year,
      month: r.month,
      domesticVisitors: r.domesticVisitors,
      internationalVisitors: r.internationalVisitors,
      avgStayDays: r.avgStayDays,
      tourismRevenueUSD: r.tourismRevenueUSD,
      satisfactionIndex: r.satisfactionIndex,
      peakSeason: Boolean(r.peakSeason),
      notes: r.notes || '',
    });
    setShowRecordModal(true);
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...recordForm,
        year: Number(recordForm.year),
        month: Number(recordForm.month),
        domesticVisitors: Number(recordForm.domesticVisitors),
        internationalVisitors: Number(recordForm.internationalVisitors),
        avgStayDays: Number(recordForm.avgStayDays),
        tourismRevenueUSD: Number(recordForm.tourismRevenueUSD),
        satisfactionIndex: Number(recordForm.satisfactionIndex),
      };
      if (editingRecordId) {
        await api.put(`/tourism-records/${editingRecordId}`, payload);
        notify('Tourism data record updated.');
      } else {
        await api.post('/tourism-records', payload);
        notify('Tourism data record created.');
      }
      setShowRecordModal(false);
      await loadAllAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!window.confirm('Delete this tourism telemetry record?')) return;
    try {
      await api.delete(`/tourism-records/${id}`);
      notify('Tourism record deleted.');
      await loadAllAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Review moderation & Visitor status
  const handleReviewStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/reviews/${id}/status`, { status });
      setReviews((prev) => prev.map((r) => (r._id === id ? data.review : r)));
      notify(`Review status updated to ${status}.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleUserStatus = async (id, currentActive) => {
    try {
      await api.patch(`/users/${id}/status`, { isActive: !currentActive });
      setVisitors((prev) =>
        prev.map((v) => (v.id === id ? { ...v, isActive: !currentActive } : v))
      );
      notify('Visitor account status updated.');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading && !analytics) return <LoadingSpinner label="Loading Admin Command Center..." />;

  const kpis = analytics?.kpis || {};
  const filteredBookings =
    bookingFilter === 'All' ? bookings : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E36414]">
            Administrator Command Center
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0F4C5C]">
            TourVista Operations & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage destinations, booking requests, tourism telemetry records, visitors, and reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-stone-50"
          >
            <Download className="h-4 w-4 text-[#2A9D8F]" />
            Export Telemetry CSV
          </button>
          <button
            onClick={handleExportBundle}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-stone-50"
          >
            <Database className="h-4 w-4 text-[#E36414]" />
            Export Databricks JSON
          </button>
          <button
            onClick={openCreateDest}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0A3642]"
          >
            <Plus className="h-4 w-4" />
            Add Destination
          </button>
        </div>
      </div>

      {bannerMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === t.id
                  ? 'bg-[#0F4C5C] text-white shadow-xs'
                  : 'border border-stone-200 bg-white text-slate-600 hover:bg-stone-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mt-7 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Destinations Managed</p>
              <p className="mt-1.5 text-3xl font-extrabold text-[#0F4C5C]">
                {kpis.totalDestinations || 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">Active catalog listings</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Total Booking Requests</p>
              <p className="mt-1.5 text-3xl font-extrabold text-[#E36414]">
                {bookings.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bookings.filter((b) => b.status === 'Pending').length} awaiting review
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Recorded Tourism Revenue</p>
              <p className="mt-1.5 text-3xl font-extrabold text-[#2A9D8F]">
                ${Math.round((kpis.totalTourismRevenueUSD || 0) / 1000000).toLocaleString()}M
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {records.length} telemetry records stored
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">Registered Visitors</p>
              <p className="mt-1.5 text-3xl font-extrabold text-slate-800">
                {visitors.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">{reviews.length} total reviews</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                Visitor Flow Seasonality
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.monthlyTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                    <Area
                      type="monotone"
                      dataKey="totalVisitors"
                      name="Total Visitors"
                      stroke="#0F4C5C"
                      fill="#0F4C5C"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                Booking Pipeline by Status
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.bookingStatuses || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Bookings" fill="#E36414" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DESTINATIONS CRUD */}
      {activeTab === 'destinations' && (
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
              Manage Destinations ({destinations.length})
            </h2>
            <button
              onClick={openCreateDest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E36414] px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              New Destination
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Destination</th>
                  <th className="py-3 pr-4">Region</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Avg Cost</th>
                  <th className="py-3 pr-4">Monthly Visits</th>
                  <th className="py-3 pr-4">Rating</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {destinations.map((d) => (
                  <tr key={d._id} className="hover:bg-stone-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-800">
                      {d.name}
                      <span className="block text-xs font-normal text-slate-500">{d.country}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{d.region}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#0F4C5C]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F4C5C]">
                        {d.category}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold">${d.averageCostPerDay}/d</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {Number(d.visitorCountMonthly).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-amber-600">★ {d.rating}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEditDest(d)}
                          className="rounded-lg border border-stone-200 p-1.5 text-slate-600 hover:bg-stone-100"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDestination(d._id, d.name)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BOOKINGS MANAGEMENT */}
      {activeTab === 'bookings' && (
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
              Manage Traveler Bookings ({filteredBookings.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setBookingFilter(st)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    bookingFilter === st
                      ? 'bg-[#0F4C5C] text-white'
                      : 'bg-stone-100 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-3">Ref</th>
                  <th className="py-3 pr-3">Traveler</th>
                  <th className="py-3 pr-3">Destination</th>
                  <th className="py-3 pr-3">Dates & Tier</th>
                  <th className="py-3 pr-3">Total</th>
                  <th className="py-3 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-stone-50/70">
                    <td className="py-3 pr-3 font-mono text-xs font-bold text-slate-600">
                      {b.bookingReference}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-800">{b.travelerName}</p>
                      <p className="text-xs text-slate-500">{b.travelerEmail}</p>
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#0F4C5C]">
                      {b.destination?.name || 'N/A'}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">
                      {new Date(b.checkInDate).toLocaleDateString()} –{' '}
                      {new Date(b.checkOutDate).toLocaleDateString()}
                      <span className="block text-slate-400">
                        {b.packageTier} · {b.guests?.adults}A/{b.guests?.children || 0}C
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-bold text-slate-800">
                      ${Number(b.estimatedTotal).toLocaleString()}
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={b.status}
                        onChange={(e) => handleBookingStatusChange(b._id, e.target.value, b.adminNotes)}
                        className="rounded-lg border border-stone-200 bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: TOURISM RECORDS CRUD */}
      {activeTab === 'records' && (
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                Tourism Data Collection Records ({records.length})
              </h2>
              <p className="text-xs text-slate-500">
                Add or update monthly telemetry records to drive TourVista’s live visualizations.
              </p>
            </div>
            <button
              onClick={openCreateRecord}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2A9D8F] px-3.5 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Add Tourism Record
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-3">Code</th>
                  <th className="py-3 pr-3">Destination</th>
                  <th className="py-3 pr-3">Period</th>
                  <th className="py-3 pr-3">Domestic</th>
                  <th className="py-3 pr-3">International</th>
                  <th className="py-3 pr-3">Revenue (USD)</th>
                  <th className="py-3 pr-3">Satisfaction</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {records.slice(0, 25).map((r) => (
                  <tr key={r._id} className="hover:bg-stone-50/70">
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-600">{r.recordCode}</td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800">
                      {r.destination?.name || 'Unknown'}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-600">
                      {r.year}-{String(r.month).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {Number(r.domesticVisitors).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {Number(r.internationalVisitors).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#0F4C5C]">
                      ${Number(r.tourismRevenueUSD).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#2A9D8F]">
                      {r.satisfactionIndex}%
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditRecord(r)}
                          className="rounded-lg border border-stone-200 p-1.5 text-slate-600 hover:bg-stone-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRecord(r._id)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: VISITORS & REVIEWS */}
      {activeTab === 'visitors' && (
        <div className="mt-7 space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
              Registered Visitors Directory ({visitors.length})
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 text-xs uppercase text-slate-500">
                    <th className="py-3 pr-3">Visitor</th>
                    <th className="py-3 pr-3">Country</th>
                    <th className="py-3 pr-3">Role</th>
                    <th className="py-3 pr-3">Bookings</th>
                    <th className="py-3 pr-3">Reviews</th>
                    <th className="py-3 pr-3">Est. Spend</th>
                    <th className="py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {visitors.map((v) => (
                    <tr key={v.id} className="hover:bg-stone-50/70">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-slate-800">{v.name}</p>
                        <p className="text-xs text-slate-500">{v.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-slate-600">{v.country}</td>
                      <td className="py-3 pr-3 uppercase text-xs font-bold text-[#0F4C5C]">
                        {v.role}
                      </td>
                      <td className="py-3 pr-3 font-semibold">{v.totalBookings}</td>
                      <td className="py-3 pr-3">{v.totalReviews}</td>
                      <td className="py-3 pr-3 font-semibold text-[#2A9D8F]">
                        ${Number(v.totalSpent || 0).toLocaleString()}
                      </td>
                      <td className="py-3 text-right">
                        {v.role !== 'admin' ? (
                          <button
                            onClick={() => handleToggleUserStatus(v.id, v.isActive)}
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              v.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {v.isActive ? 'Active' : 'Deactivated'}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Protected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
              Visitor Feedback & Reviews Moderation ({reviews.length})
            </h2>
            <div className="mt-4 space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <strong className="text-slate-800">{rev.user?.name}</strong>
                      <span className="text-slate-400">on</span>
                      <strong className="text-[#0F4C5C]">{rev.destination?.name}</strong>
                      <span className="font-bold text-amber-600">★ {rev.rating}</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-800">{rev.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{rev.comment}</p>
                  </div>
                  <select
                    value={rev.status}
                    onChange={(e) => handleReviewStatus(rev._id, e.target.value)}
                    className="self-start rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold sm:self-center"
                  >
                    <option value="Published">Published</option>
                    <option value="Flagged">Flagged</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: DATABRICKS LAKEHOUSE SYNC */}
      {activeTab === 'databricks' && (
        <div className="mt-7 space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Cloud className="h-5 w-5 text-[#E36414]" />
                  <h2 className="font-display text-xl font-bold text-[#0F4C5C]">
                    Databricks Lakehouse & Google Drive Pipeline
                  </h2>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Sync live MongoDB collections directly into Databricks Unity Catalog Delta tables
                  or import the PySpark Medallion pipeline notebook.
                </p>
              </div>
              <span
                className={`self-start rounded-full px-3 py-1 text-xs font-bold ${
                  databricksStatus?.configured
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {databricksStatus?.configured ? 'Workspace Connected' : 'Awaiting Workspace Credentials'}
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4">
                <p className="text-xs font-semibold text-slate-500">Target Unity Catalog</p>
                <p className="mt-1 font-mono text-sm font-bold text-[#0F4C5C]">
                  {databricksStatus?.targetNamespace || 'workspace.tourvista'}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4">
                <p className="text-xs font-semibold text-slate-500">Databricks Host</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-slate-700">
                  {databricksStatus?.host || 'Set DATABRICKS_HOST'}
                </p>
              </div>
              <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4">
                <p className="text-xs font-semibold text-slate-500">SQL Warehouse ID</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-slate-700">
                  {databricksStatus?.warehouseId || 'Set DATABRICKS_WAREHOUSE_ID'}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={handleDatabricksTest}
                disabled={databricksBusy}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-stone-50 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4 text-[#0F4C5C]" />
                Test Warehouse Connection
              </button>
              <button
                onClick={handleDatabricksSync}
                disabled={databricksBusy}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E36414] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#c8550e] disabled:opacity-50"
              >
                <Database className="h-4 w-4" />
                Sync MongoDB → Databricks Delta
              </button>
              <button
                onClick={handleDownloadNotebook}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0A3642]"
              >
                <FileCode2 className="h-4 w-4 text-[#F4A261]" />
                Download Databricks Notebook (.py)
              </button>
              <button
                onClick={handleExportBundle}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-stone-50"
              >
                <Download className="h-4 w-4 text-[#2A9D8F]" />
                Download JSON Bundle
              </button>
            </div>

            {databricksResult && (
              <div className="mt-4 rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-3 text-xs font-medium text-slate-700">
                {databricksResult}
              </div>
            )}

            <div className="mt-6 rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-800">How to attach your Databricks workspace (2 options):</p>
              <p>
                <strong>Option 1 (Direct Server Sync):</strong> Add{' '}
                <code>DATABRICKS_HOST</code>, <code>DATABRICKS_TOKEN</code>, and{' '}
                <code>DATABRICKS_WAREHOUSE_ID</code> to your Railway service variables, then click{' '}
                <strong>Sync MongoDB → Databricks Delta</strong> above.
              </p>
              <p>
                <strong>Option 2 (Databricks Notebook Pull):</strong> Import{' '}
                <code>tourvista_lakehouse_pipeline.py</code> into Databricks and run it to pull live
                JSON directly from TourVista into Bronze, Silver, and Gold Delta tables.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DESTINATION MODAL */}
      {showDestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-display text-xl font-bold text-[#0F4C5C]">
                {editingDestId ? 'Edit Destination' : 'Add New Destination'}
              </h3>
              <button onClick={() => setShowDestModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDestination} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Name</label>
                  <input
                    required
                    value={destForm.name}
                    onChange={(e) => setDestForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Country</label>
                  <input
                    required
                    value={destForm.country}
                    onChange={(e) => setDestForm((p) => ({ ...p, country: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Region</label>
                  <select
                    value={destForm.region}
                    onChange={(e) => setDestForm((p) => ({ ...p, region: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  >
                    {['Asia', 'Europe', 'Americas', 'Africa', 'Oceania', 'Middle East'].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
                  <select
                    value={destForm.category}
                    onChange={(e) => setDestForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  >
                    {['Cultural', 'Beach', 'Mountain', 'Heritage', 'Adventure', 'City', 'Wildlife'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Cost / Day ($)</label>
                  <input
                    type="number"
                    required
                    value={destForm.averageCostPerDay}
                    onChange={(e) => setDestForm((p) => ({ ...p, averageCostPerDay: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Tagline</label>
                <input
                  required
                  value={destForm.tagline}
                  onChange={(e) => setDestForm((p) => ({ ...p, tagline: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
                <textarea
                  rows={3}
                  required
                  value={destForm.description}
                  onChange={(e) => setDestForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Best Time</label>
                  <input
                    required
                    value={destForm.bestTimeToVisit}
                    onChange={(e) => setDestForm((p) => ({ ...p, bestTimeToVisit: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Monthly Visits</label>
                  <input
                    type="number"
                    value={destForm.visitorCountMonthly}
                    onChange={(e) => setDestForm((p) => ({ ...p, visitorCountMonthly: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Popularity (0–100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={destForm.popularityScore}
                    onChange={(e) => setDestForm((p) => ({ ...p, popularityScore: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Highlights (comma separated)
                </label>
                <input
                  value={destForm.highlightsText}
                  onChange={(e) => setDestForm((p) => ({ ...p, highlightsText: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={destForm.featured}
                  onChange={(e) => setDestForm((p) => ({ ...p, featured: e.target.checked }))}
                />
                Feature this destination on the TourVista home page
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowDestModal(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F4C5C] px-5 py-2 text-sm font-semibold text-white"
                >
                  Save Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOURISM RECORD MODAL */}
      {showRecordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-display text-xl font-bold text-[#0F4C5C]">
                {editingRecordId ? 'Edit Tourism Record' : 'Add Tourism Telemetry Record'}
              </h3>
              <button onClick={() => setShowRecordModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Destination</label>
                <select
                  required
                  value={recordForm.destination}
                  onChange={(e) => setRecordForm((p) => ({ ...p, destination: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                >
                  {destinations.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} ({d.country})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Year</label>
                  <input
                    type="number"
                    required
                    value={recordForm.year}
                    onChange={(e) => setRecordForm((p) => ({ ...p, year: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Month (1–12)</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={recordForm.month}
                    onChange={(e) => setRecordForm((p) => ({ ...p, month: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Domestic Visitors
                  </label>
                  <input
                    type="number"
                    required
                    value={recordForm.domesticVisitors}
                    onChange={(e) => setRecordForm((p) => ({ ...p, domesticVisitors: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    International Visitors
                  </label>
                  <input
                    type="number"
                    required
                    value={recordForm.internationalVisitors}
                    onChange={(e) =>
                      setRecordForm((p) => ({ ...p, internationalVisitors: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Avg Stay (d)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={recordForm.avgStayDays}
                    onChange={(e) => setRecordForm((p) => ({ ...p, avgStayDays: e.target.value }))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Revenue ($)</label>
                  <input
                    type="number"
                    required
                    value={recordForm.tourismRevenueUSD}
                    onChange={(e) =>
                      setRecordForm((p) => ({ ...p, tourismRevenueUSD: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Satisfaction (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={100}
                    required
                    value={recordForm.satisfactionIndex}
                    onChange={(e) =>
                      setRecordForm((p) => ({ ...p, satisfactionIndex: e.target.value }))
                    }
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Notes</label>
                <input
                  value={recordForm.notes}
                  onChange={(e) => setRecordForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRecordModal(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2A9D8F] px-5 py-2 text-sm font-semibold text-white"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
