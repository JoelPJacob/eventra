import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

const MARK_PATH =
  'M10 6H30A7 7 0 0 1 37 13V15.5A4.5 4.5 0 0 0 37 24.5V27A7 7 0 0 1 30 34H10A7 7 0 0 1 3 27V24.5A4.5 4.5 0 0 0 3 15.5V13A7 7 0 0 1 10 6Z' +
  'M20 10.5c.9 5.6 3 7.7 8.5 9.5-5.5 1.8-7.6 3.9-8.5 9.5-.9-5.6-3-7.7-8.5-9.5 5.5-1.8 7.6-3.9 8.5-9.5z';

/** Eventra mark: a tilted ticket stub with a spark cut out of its centre. */
export function LogoMark({ className }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      {/* same geometry as brand/logo/svg/eventra-mark.svg */}
      <path transform="rotate(-12 20 20)" fillRule="evenodd" fill={`url(#${id}g)`} d={MARK_PATH} />
    </svg>
  );
}

export default function Logo({ to = '/', light = false, className }) {
  return (
    <Link to={to} className={cn('flex shrink-0 items-center gap-2', className)}>
      <LogoMark className="drop-shadow-[0_6px_10px_rgba(124,58,237,0.35)]" />
      <span className={cn('font-display text-xl font-bold tracking-tight', light ? 'text-white' : 'text-zinc-900')}>
        event<span className={light ? 'text-pink-400' : 'text-brand-600'}>ra</span>
      </span>
    </Link>
  );
}
