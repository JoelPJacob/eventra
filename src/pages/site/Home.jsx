import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BadgePercent, CalendarDays, ChevronLeft, ChevronRight, Clock, Flame,
  Headphones, MapPin, RotateCcw, ShieldCheck, Sparkles, Zap,
} from 'lucide-react';
import Img from '../../components/Img';
import EventCard from '../../components/EventCard';
import CategoryIcon from '../../components/CategoryIcon';
import { useStore } from '../../store/StoreContext';
import { DATE_FILTERS, cn, fmtLongDate, fmtTime, inr, matchesDate, minPrice, soldPct } from '../../lib/utils';

function Hero({ items }) {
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
  const go = (d) => setI((x) => (x + d + items.length) % items.length);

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
          <Link to={`/events/${e.slug}`} key={e.id} className="block aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10 animate-fade-up">
            <Img src={e.image} alt={e.title} className="h-full w-full object-cover" />
          </Link>
        </div>
      </div>

      {items.length > 1 && (
        <div className="container-x relative flex items-center gap-3 pb-8">
          <button onClick={() => go(-1)} className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Previous"><ChevronLeft className="size-5" /></button>
          <button onClick={() => go(1)} className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Next"><ChevronRight className="size-5" /></button>
          <div className="ml-2 flex gap-1.5">
            {items.map((it, k) => (
              <button key={it.id} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={cn('h-1.5 rounded-full transition-all', k === idx ? 'w-8 bg-white' : 'w-3 bg-white/30')} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function SectionHeader({ title, subtitle, to, icon: Icon }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
          {Icon && <Icon className="size-6 text-brand-600" />} {title}
        </h2>
        {subtitle && <p className="mt-1 text-zinc-500">{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 hover:gap-2 transition-all">
          See all <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const { state, dispatch, publicEvents } = useStore();
  const [tab, setTab] = useState('all');
  const cityLabel = state.city === 'All Cities' ? 'India' : state.city;

  const featured = useMemo(() => {
    const f = publicEvents.filter((e) => e.featured);
    return (f.length ? f : publicEvents).slice(0, 5);
  }, [publicEvents]);
  const trending = useMemo(() => [...publicEvents].sort((a, b) => soldPct(b) - soldPct(a)).slice(0, 10), [publicEvents]);
  const upcoming = publicEvents.filter((e) => matchesDate(e.date, tab)).slice(0, 8);
  const catCount = (id) => publicEvents.filter((e) => e.categoryId === id).length;
  const venues = state.venues.filter((v) => state.city === 'All Cities' || v.city === state.city).slice(0, 4);

  if (!publicEvents.length) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-3xl font-bold">No upcoming events in {state.city} yet</h1>
        <p className="mt-2 text-zinc-500">Try another city – there's plenty happening elsewhere.</p>
        <button onClick={() => dispatch({ type: 'city/set', city: 'All Cities' })} className="btn btn-primary mt-6">Show all cities</button>
      </div>
    );
  }

  return (
    <>
      <Hero items={featured} />

      {/* Categories */}
      <section className="container-x py-14">
        <SectionHeader title="Explore by category" subtitle={`What are you in the mood for in ${cityLabel}?`} />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {state.categories.map((c) => (
            <Link key={c.id} to={`/events?category=${c.id}`} className="group flex flex-col items-center gap-2 rounded-2xl border bg-white p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="grid size-12 place-items-center rounded-2xl transition group-hover:scale-110" style={{ background: c.color + '1a', color: c.color }}>
                <CategoryIcon name={c.icon} className="size-6" />
              </span>
              <span className="text-[13px] font-semibold leading-tight">{c.name}</span>
              <span className="text-xs text-zinc-400">{catCount(c.id)} events</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="container-x">
        <SectionHeader title={`Trending in ${cityLabel}`} subtitle="Selling fast – grab yours before they're gone" to="/events?sort=popular" icon={Flame} />
        <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          {trending.map((e) => (
            <EventCard key={e.id} event={e} className="w-56 shrink-0 snap-start sm:w-60" />
          ))}
        </div>
      </section>

      {/* Promo */}
      <section className="container-x py-14">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-brand-700 via-fuchsia-600 to-pink-500 p-8 text-white md:p-12">
          <div className="absolute -right-10 -top-10 size-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 right-40 size-56 rounded-full bg-amber-300/20 blur-2xl" />
          <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold"><BadgePercent className="size-4" /> Limited offer</span>
              <h3 className="mt-3 text-3xl font-bold md:text-4xl">Flat 20% off your next booking</h3>
              <p className="mt-2 text-white/80">Use code <b className="rounded-md bg-white/20 px-2 py-0.5 font-mono">EVENTRA20</b> at checkout. Max discount ₹500.</p>
            </div>
            <Link to="/events" className="btn bg-white px-6 py-3 text-base text-brand-700 hover:bg-zinc-100">Explore events</Link>
          </div>
        </div>
      </section>

      {/* Upcoming */}
      <section className="container-x">
        <SectionHeader title={`Upcoming in ${cityLabel}`} subtitle="Plan your next outing" to={`/events?date=${tab}`} icon={CalendarDays} />
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
          {DATE_FILTERS.map((f) => (
            <button key={f.id} onClick={() => setTab(f.id)} className={cn('shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition', tab === f.id ? 'border-zinc-900 bg-zinc-900 text-white' : 'bg-white hover:border-zinc-400')}>
              {f.id === 'all' ? 'All' : f.label}
            </button>
          ))}
        </div>
        {upcoming.length ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {upcoming.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed bg-white py-16 text-center text-zinc-500">
            Nothing scheduled for this period. <button onClick={() => setTab('all')} className="font-semibold text-brand-700">See all dates</button>
          </div>
        )}
      </section>

      {/* Venues */}
      {venues.length > 0 && (
        <section className="container-x pt-16">
          <SectionHeader title="Popular venues" subtitle="Where the city comes alive" icon={MapPin} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {venues.map((v) => (
              <Link key={v.id} to={`/events?q=${encodeURIComponent(v.name)}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Img src={v.image} alt={v.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="font-semibold">{v.name}</h3>
                  <p className="text-xs text-white/70">{v.address.split(',').slice(-2).join(',')} · {state.events.filter((e) => e.venueId === v.id && e.status === 'published').length} events</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Why us */}
      <section className="container-x pt-16">
        <div className="grid gap-4 rounded-3xl border bg-white p-6 sm:grid-cols-2 lg:grid-cols-4 md:p-8">
          {[
            [Zap, 'Instant confirmation', 'E-tickets delivered in seconds'],
            [ShieldCheck, '100% secure payments', 'UPI, cards & net banking'],
            [RotateCcw, 'Easy cancellations', 'Hassle-free refunds where eligible'],
            [Headphones, '24×7 support', "We're here when you need us"],
          ].map(([I, t, s]) => (
            <div key={t} className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><I className="size-5" /></span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-sm text-zinc-500">{s}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
