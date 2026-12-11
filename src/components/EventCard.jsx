import { Link } from 'react-router-dom';
import { MapPin, Play } from 'lucide-react';
import Img from './Img';
import { useStore } from '../store/StoreContext';
import { hasVideo } from '../lib/video';
import { cn, fmtTime, inr, minPrice, relativeDay, ticketsLeft, totalCapacity } from '../lib/utils';

/*
 * Event poster card (one design everywhere): 4:5 poster with category chip, availability chip,
 * ▶ Video badge and the date on a dark fade; then title, venue and price.
 */
export default function EventCard({ event, className }) {
  const { getVenue, getCategory } = useStore();
  const venue = getVenue(event.venueId);
  const cat = getCategory(event.categoryId);
  const left = ticketsLeft(event);
  const fastFilling = left > 0 && left / totalCapacity(event) < 0.25;
  const price = minPrice(event);

  return (
    <Link to={`/events/${event.slug}`} className={cn('group block', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-200 shadow-sm ring-1 ring-black/5">
        <Img src={event.image} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/75 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {cat && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 backdrop-blur">{cat.name}</span>}
          {hasVideo(event) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur"><Play className="size-3 fill-current" /> Video</span>
          )}
        </div>
        {left === 0 ? (
          <span className="absolute right-3 top-3 rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white">Sold out</span>
        ) : fastFilling ? (
          <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white">Fast filling</span>
        ) : null}
        <div className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white">
          {relativeDay(event.date)} · {fmtTime(event.time)}
        </div>
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-zinc-900 group-hover:text-brand-700">{event.title}</h3>
        <p className="mt-1 flex items-center gap-1 truncate text-sm text-zinc-500">
          <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{venue?.name}, {venue?.city}</span>
        </p>
        <p className="mt-1 text-sm font-semibold text-zinc-800">{price === 0 ? 'Free' : `${inr(price)} onwards`}</p>
      </div>
    </Link>
  );
}

/** Horizontal, snap-scrolling row of cards (swipe / trackpad / shift+wheel). No arrow buttons. */
export function EventRow({ events, cardClassName = 'w-56 sm:w-60' }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:px-8">
      {events.map((e) => <EventCard key={e.id} event={e} className={cn('shrink-0 snap-start', cardClassName)} />)}
    </div>
  );
}
