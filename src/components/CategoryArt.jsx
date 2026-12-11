import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

/*
 * 3D category illustrations (Microsoft Fluent Emoji 3D, MIT, see public/categories/LICENSE.txt).
 * Category records store the key in `art`; the admin picks from this list.
 */
export const ART = [
  'speaker-high-volume', 'guitar', 'headphone', 'studio-microphone', 'microphone', 'mirror-ball', 'party-popper',
  'face-with-tears-of-joy', 'performing-arts', 'clapper-board', 'running-shoe', 'trophy', 'soccer-ball',
  'tropical-drink', 'hamburger', 'light-bulb', 'artist-palette', 'framed-picture', 'video-game', 'camping',
  'rocket', 'ticket',
];

export const artSrc = (key) => `/categories/${ART.includes(key) ? key : 'ticket'}.webp`;

export function CategoryArt({ art, className, alt = '' }) {
  return <img src={artSrc(art)} alt={alt} loading="lazy" draggable={false} className={cn('select-none object-contain', className)} />;
}

/** "Explore events" tile: name on top, 3D illustration with a soft floor shadow, tinted card. */
export function CategoryTile({ category: c, to, count, className }) {
  return (
    <Link
      to={to}
      className={cn('group relative flex aspect-[4/5] flex-col items-center overflow-hidden rounded-3xl border bg-white px-2 pt-4 text-center transition hover:-translate-y-1 hover:shadow-xl', className)}
      style={{ borderColor: c.color + '33', backgroundImage: `linear-gradient(to bottom, #fff 20%, ${c.color}24)` }}
    >
      <span className="font-display text-[15px] font-semibold leading-tight text-zinc-800 sm:text-base">{c.name}</span>
      {count !== undefined && <span className="mt-0.5 text-[11px] font-medium text-zinc-400">{count} {count === 1 ? 'event' : 'events'}</span>}
      <span className="relative mt-auto mb-3 grid w-full flex-1 place-items-center">
        <span className="absolute bottom-1 h-3 w-3/5 rounded-[50%] bg-zinc-900/15 blur-[3px] transition group-hover:w-1/2 group-hover:bg-zinc-900/10" />
        <CategoryArt art={c.art} className="relative size-[68%] max-h-28 drop-shadow-md transition duration-300 group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:-rotate-3" />
      </span>
    </Link>
  );
}
