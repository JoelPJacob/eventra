import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin, Play, Sparkles } from 'lucide-react';
import Img from './Img';
import { useStore } from '../store/StoreContext';
import { parseVideo } from '../lib/video';
import { cn, fmtLongDate, fmtTime, inr, minPrice } from '../lib/utils';

/** Dark, full-width featured-event hero (top of Home). */
export default function FeaturedHero({ items }) {
  const { getVenue } = useStore();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  if (!items.length) return null;
  const idx = i % items.length;
  const e = items[idx];
  const venue = getVenue(e.venueId);
  const video = parseVideo(e.video);

  return (
    <section className="relative overflow-hidden bg-zinc-950 text-white">
      {items.map((it, k) => (
        <Img key={it.id} src={it.image} alt="" className={cn('absolute inset-0 h-full w-full scale-110 object-cover blur-2xl transition-opacity duration-1000', k === idx ? 'opacity-50' : 'opacity-0')} />
      ))}
      <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40" />
      <div className="absolute -left-40 -top-40 size-[30rem] rounded-full bg-brand-600/30 blur-3xl" />

      <div className="container-x relative grid items-center gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div key={e.id} className="animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/15 backdrop-blur">
            <Sparkles className="size-3.5 text-amber-300" /> Featured event
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] md:text-5xl lg:text-6xl">{e.title}</h1>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-300">
            <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /> {fmtLongDate(e.date)}</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" /> {fmtTime(e.time)}</span>
            <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {venue?.name}, {venue?.city}</span>
          </div>
          <p className="mt-5 line-clamp-2 max-w-xl text-zinc-300">{e.description.split('\n')[0]}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/checkout/${e.slug}`} className="btn btn-primary px-6 py-3 text-base">Book tickets</Link>
            <Link to={`/events/${e.slug}`} className="btn bg-white/10 px-6 py-3 text-base text-white ring-1 ring-white/20 hover:bg-white/20">View details</Link>
            <span className="text-sm text-zinc-400">from <b className="text-lg text-white">{inr(minPrice(e))}</b></span>
          </div>
        </div>

        <div className="relative hidden md:block">
          <Link to={`/events/${e.slug}${video ? '?play=1' : ''}`} key={e.id} className="relative block aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10 animate-fade-up">
            {video?.type === 'file' ? (
              <video src={video.src} poster={e.image} autoPlay muted loop playsInline preload="metadata" className="h-full w-full object-cover" aria-label={`${e.title} teaser`} />
            ) : (
              <Img src={e.image} alt={e.title} className="h-full w-full object-cover" />
            )}
            {video && (
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold backdrop-blur"><Play className="size-3.5 fill-current" /> Watch trailer</span>
            )}
          </Link>
        </div>
      </div>

    </section>
  );
}
