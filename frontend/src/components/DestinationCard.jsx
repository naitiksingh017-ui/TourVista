import { Link } from 'react-router-dom';
import { MapPin, Star, Users, Calendar, ArrowUpRight } from 'lucide-react';

export default function DestinationCard({ destination }) {
  const imageSrc = destination.images?.[0] || '/images/hero.jpg';

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#0F4C5C]/30"
    >
      <div className="relative h-56 overflow-hidden bg-stone-200">
        <img
          src={imageSrc}
          alt={`${destination.name}, ${destination.country}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/15 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0F4C5C] shadow-xs">
            {destination.category}
          </span>
          {destination.featured && (
            <span className="rounded-full bg-[#E36414] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              Featured
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{Number(destination.rating || 4.7).toFixed(1)}</span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <div className="flex items-center gap-1 text-xs font-medium text-stone-200">
              <MapPin className="h-3.5 w-3.5 text-[#F4A261]" />
              <span>
                {destination.country} · {destination.region}
              </span>
            </div>
            <h3 className="mt-0.5 text-lg font-bold leading-snug text-white">
              {destination.name}
            </h3>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs transition group-hover:bg-[#E36414]">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">
          {destination.tagline}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#2A9D8F]" />
            <span>{Math.round((destination.visitorCountMonthly || 0) / 1000)}k/mo visits</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span className="max-w-[110px] truncate">{destination.bestTimeToVisit}</span>
          </div>
          <div className="font-bold text-[#0F4C5C] text-sm">
            ${destination.averageCostPerDay}
            <span className="text-[11px] font-normal text-slate-500">/day</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
