import { cn } from '../lib/utils';

const STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  draft: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20',
  past: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20',
};

export default function StatusBadge({ status, className }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset', STYLES[status] || STYLES.draft, className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
