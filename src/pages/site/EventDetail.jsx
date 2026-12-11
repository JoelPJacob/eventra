import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CalendarDays, Check, Clock, Heart, Info, Languages, MapPin, Play, Share2, Timer, UserRound, Users,
} from 'lucide-react';
import Img from '../../components/Img';
import EventCard from '../../components/EventCard';
import { useStore } from '../../store/StoreContext';
import { parseVideo } from '../../lib/video';
import { cn, fmtLongDate, fmtTime, initials, inr, isUpcoming, minPrice, ticketsLeft } from '../../lib/utils';
import NotFound from './NotFound';

const terms = (hours) => [
  'Tickets once booked cannot be exchanged.',
  `Cancellations are allowed up to ${hours} hours before the event; convenience fee is non-refundable.`,
  'Please carry a valid photo ID along with your e-ticket.',
  'The organiser reserves the right of admission.',
  'Outside food, beverages and professional cameras are not permitted.',
];

export default function EventDetail() {
  const { slug } = useParams();
  const { state, settings, getEventBySlug, getVenue, getCategory } = useStore();
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [params] = useSearchParams();
  const [playing, setPlaying] = useState(params.get('play') === '1'); // ?play=1 from "Watch trailer"
  const e = getEventBySlug(slug);
  if (!e || e.status !== 'published') return <NotFound />;

  const venue = getVenue(e.venueId);
  const cat = getCategory(e.categoryId);
  const video = parseVideo(e.video);
  const left = ticketsLeft(e);
  const past = !isUpcoming(e.date);
  const canBook = left > 0 && !past;
  const similar = state.events
    .filter((x) => x.id !== e.id && x.status === 'published' && isUpcoming(x.date) && (x.categoryId === e.categoryId || x.city === e.city))
    .slice(0, 4);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  };

  const facts = [
    [CalendarDays, fmtLongDate(e.date)],
    [Clock, fmtTime(e.time)],
    [Timer, e.duration],
    [Languages, e.language],
    [Users, `Age: ${e.ageLimit}`],
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-zinc-950 text-white">
        <Img src={e.image} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/40" />
        <div className="container-x relative grid gap-8 py-10 md:grid-cols-[minmax(0,420px)_1fr] md:items-center md:py-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-white/10 md:aspect-[4/5]">
            {video && playing ? (
              video.type === 'youtube' ? (
                <iframe
                  src={video.embed}
                  title={`${e.title} trailer`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video
                  src={video.src}
                  poster={e.image}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                  ref={(v) => {
                    // Try with sound; if the browser blocks that, start muted (the viewer can unmute).
                    if (v && v.paused && !v.dataset.started) {
                      v.dataset.started = '1';
                      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
                    }
                  }}
                />
              )
            ) : (
              <>
                <Img src={e.image} alt={e.title} className="h-full w-full object-cover" />
                {video && (
                  <button onClick={() => setPlaying(true)} className="group absolute inset-0 grid place-items-center bg-black/20 transition hover:bg-black/35" aria-label="Play trailer">
                    <span className="flex flex-col items-center gap-2">
                      <span className="grid size-16 place-items-center rounded-full bg-white/95 text-brand-700 shadow-xl transition group-hover:scale-110"><Play className="ml-1 size-7 fill-current" /></span>
                      <span className="rounded-full bg-black/50 px-3 py-1 text-sm font-semibold backdrop-blur">Watch trailer</span>
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
          <div className="animate-fade-up">
            <div className="flex flex-wrap gap-2">
              {cat && <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: cat.color + '33', color: '#fff' }}>{cat.name}</span>}
              {(e.tags || []).map((t) => <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/15">{t}</span>)}
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">{e.title}</h1>
            <p className="mt-3 flex items-center gap-1.5 text-zinc-300">
              <MapPin className="size-4" /> {venue?.name}, {venue?.city}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {facts.map(([I, label]) => (
                <span key={label} className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm ring-1 ring-white/10">
                  <I className="size-4 text-brand-300" /> {label}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {canBook ? (
                <Link to={`/checkout/${e.slug}`} className="btn btn-primary px-7 py-3 text-base">Book tickets</Link>
              ) : (
                <span className="btn cursor-default bg-white/10 px-7 py-3 text-base text-zinc-300">{past ? 'Event ended' : 'Sold out'}</span>
              )}
              <button onClick={() => setLiked((v) => !v)} className={cn('btn bg-white/10 px-4 py-3 text-white ring-1 ring-white/15 hover:bg-white/20', liked && 'text-pink-400')}>
                <Heart className={cn('size-5', liked && 'fill-current')} /> {liked ? 'Interested' : "I'm interested"}
              </button>
              <button onClick={share} className="btn bg-white/10 px-4 py-3 text-white ring-1 ring-white/15 hover:bg-white/20">
                {copied ? <Check className="size-5" /> : <Share2 className="size-5" />} {copied ? 'Link copied' : 'Share'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-bold">About the event</h2>
            <p className="mt-4 leading-relaxed whitespace-pre-line text-zinc-600">{e.description}</p>
          </section>

          {e.highlights?.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">Highlights</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {e.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-xl border bg-white p-4">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700"><Check className="size-3.5" /></span>
                    <span className="text-sm font-medium">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {e.artists?.length > 0 && (
            <section>
              <h2 className="text-2xl font-bold">Artists & speakers</h2>
              <div className="mt-4 flex flex-wrap gap-6">
                {e.artists.map((a) => (
                  <div key={a.name} className="w-28 text-center">
                    {a.image ? (
                      <Img src={a.image} alt={a.name} className="mx-auto size-24 rounded-full object-cover ring-4 ring-white shadow" />
                    ) : (
                      <div className="mx-auto grid size-24 place-items-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">{initials(a.name) || <UserRound />}</div>
                    )}
                    <p className="mt-2 text-sm font-semibold leading-tight">{a.name}</p>
                    <p className="text-xs text-zinc-500">{a.role}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {venue && (
            <section>
              <h2 className="text-2xl font-bold">Venue</h2>
              <div className="mt-4 overflow-hidden rounded-2xl border bg-white">
                <iframe
                  title="Venue map"
                  className="h-64 w-full"
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(venue.address)}&z=14&output=embed`}
                />
                <div className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold">{venue.name}</p>
                    <p className="text-sm text-zinc-500">{venue.address}</p>
                  </div>
                  <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.address)}`} className="btn btn-outline btn-sm shrink-0">
                    Directions
                  </a>
                </div>
              </div>
            </section>
          )}

          <section>
            <h2 className="text-2xl font-bold">Terms & conditions</h2>
            <ul className="mt-4 space-y-2 text-sm text-zinc-600">
              {terms(settings.booking.cancellationHours).map((t) => (
                <li key={t} className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0 text-zinc-400" /> {t}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-zinc-500">
              See the full <Link to="/terms" className="font-medium text-brand-700 hover:underline">Terms</Link> and{' '}
              <Link to="/refund-policy" className="font-medium text-brand-700 hover:underline">Refund policy</Link>.
            </p>
            <p className="mt-2 text-sm text-zinc-500">Organised by <b className="text-zinc-700">{e.organizer}</b></p>
          </section>
        </div>

        {/* Ticket card */}
        <aside>
          <div className="sticky top-32 rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-zinc-500">Tickets starting from</p>
            <p className="font-display text-3xl font-bold">{inr(minPrice(e))}</p>
            <div className="mt-5 space-y-3">
              {e.tickets.map((t) => {
                const l = t.total - t.sold;
                return (
                  <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border p-3.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{t.name}</p>
                      {t.description && <p className="truncate text-xs text-zinc-500">{t.description}</p>}
                      <p className={cn('mt-0.5 text-xs font-medium', l === 0 ? 'text-rose-600' : l < 30 ? 'text-amber-600' : 'text-emerald-600')}>
                        {l === 0 ? 'Sold out' : l < 30 ? `Only ${l} left` : 'Available'}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold">{inr(t.price)}</p>
                  </div>
                );
              })}
            </div>
            {canBook ? (
              <Link to={`/checkout/${e.slug}`} className="btn btn-primary mt-6 w-full py-3 text-base">Book now</Link>
            ) : (
              <button disabled className="btn btn-dark mt-6 w-full py-3 text-base">{past ? 'Event ended' : 'Sold out'}</button>
            )}
            <p className="mt-3 text-center text-xs text-zinc-400">Secure checkout · Instant e-ticket</p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="container-x">
          <h2 className="mb-6 text-2xl font-bold">You might also like</h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
            {similar.map((x) => <EventCard key={x.id} event={x} />)}
          </div>
        </section>
      )}
    </>
  );
}
