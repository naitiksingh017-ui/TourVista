export default function LoadingSpinner({ label = 'Loading TourVista...' }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 px-4 py-12">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-[#0F4C5C]" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
