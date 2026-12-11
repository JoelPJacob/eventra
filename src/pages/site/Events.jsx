import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import EventCard from '../../components/EventCard';
import CategoryIcon from '../../components/CategoryIcon';
import Select from '../../components/Select';
import { useStore } from '../../store/StoreContext';
import { DATE_FILTERS, cn, matchesDate, minPrice, soldPct } from '../../lib/utils';

const PRICES = [
  { id: 'any', label: 'Any price', test: () => true },
  { id: 'u500', label: 'Under ₹500', test: (p) => p < 500 },
  { id: '500-1500', label: '₹500 – ₹1,500', test: (p) => p >= 500 && p <= 1500 },
  { id: '1500-3000', label: '₹1,500 – ₹3,000', test: (p) => p > 1500 && p <= 3000 },
  { id: '3000+', label: 'Above ₹3,000', test: (p) => p > 3000 },
];
const SORTS = [
  { id: 'date', label: 'Date: soonest' },
  { id: 'popular', label: 'Popularity' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

export default function Events() {
  const { state, dispatch, publicEvents, getVenue, getCategory } = useStore();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const date = params.get('date') || 'all';
  const price = params.get('price') || 'any';
  const sort = params.get('sort') || 'date';

  const update = (k, v) => {
    const p = new URLSearchParams(params);
    if (!v || v === 'all' || v === 'any') p.delete(k);
    else p.set(k, v);
    setParams(p, { replace: true });
  };

  const list = useMemo(() => {
    const needle = q.toLowerCase();
    const priceTest = PRICES.find((p) => p.id === price)?.test || (() => true);
    const out = publicEvents.filter((e) => {
      if (category && e.categoryId !== category) return false;
      if (!matchesDate(e.date, date)) return false;
      if (!priceTest(minPrice(e))) return false;
      if (needle) {
        const hay = [e.title, e.city, getVenue(e.venueId)?.name, getCategory(e.categoryId)?.name, ...e.artists.map((a) => a.name), ...(e.tags || [])]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    const sorters = {
      popular: (a, b) => soldPct(b) - soldPct(a),
      'price-asc': (a, b) => minPrice(a) - minPrice(b),
      'price-desc': (a, b) => minPrice(b) - minPrice(a),
    };
    return sorters[sort] ? [...out].sort(sorters[sort]) : out;
  }, [publicEvents, q, category, date, price, sort, getVenue, getCategory]);

  const activeCount = [category, date !== 'all', price !== 'any'].filter(Boolean).length;
  const chip = (active) => cn('rounded-full border px-3.5 py-1.5 text-sm font-medium transition', active ? 'border-brand-600 bg-brand-50 text-brand-700' : 'bg-white hover:border-zinc-400');

  const Filters = (
    <div className="space-y-7">
      <div>
        <h4 className="mb-3 text-sm font-semibold">Date</h4>
        <div className="flex flex-wrap gap-2">
          {DATE_FILTERS.map((f) => (
            <button key={f.id} onClick={() => update('date', f.id)} className={chip(date === f.id)}>{f.label}</button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-3 text-sm font-semibold">Category</h4>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => update('category', '')} className={chip(!category)}>All</button>
          {state.categories.map((c) => (
            <button key={c.id} onClick={() => update('category', c.id)} className={cn(chip(category === c.id), 'flex items-center gap-1.5')}>
              <CategoryIcon name={c.icon} className="size-3.5" style={{ color: c.color }} /> {c.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-3 text-sm font-semibold">Price</h4>
        <div className="space-y-2">
          {PRICES.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input type="radio" name="price" checked={price === p.id} onChange={() => update('price', p.id)} className="size-4 accent-brand-600" />
              {p.label}
            </label>
          ))}
        </div>
      </div>
      {activeCount > 0 && (
        <button onClick={() => setParams(q ? { q } : {}, { replace: true })} className="btn btn-outline w-full">Clear filters</button>
      )}
    </div>
  );

  return (
    <>
    <div className="container-x py-8 md:py-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">{state.city === 'All Cities' ? 'All cities' : state.city}</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">
            {category ? getCategory(category)?.name : 'All events'}
            {q && <span className="text-zinc-400"> · “{q}”</span>}
          </h1>
          <p className="mt-1 text-zinc-500">{list.length} events found</p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input value={q} onChange={(e) => update('q', e.target.value)} placeholder="Search…" className="input pl-9" />
          </div>
          <Select
            aria-label="Sort events"
            value={sort}
            onChange={(v) => update('sort', v === 'date' ? '' : v)}
            options={SORTS.map((s) => ({ value: s.id, label: s.label }))}
            className="w-auto"
          />
          <button onClick={() => setShowFilters(true)} className="btn btn-outline relative lg:hidden">
            <SlidersHorizontal className="size-4" />
            {activeCount > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] text-white">{activeCount}</span>}
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border bg-white p-5">{Filters}</div>
        </aside>

        <div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3">
              {list.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed bg-white px-6 py-20 text-center">
              <p className="text-lg font-semibold">No events match your filters</p>
              <p className="mt-1 text-zinc-500">Try widening the date range or clearing filters.</p>
              <div className="mt-5 flex justify-center gap-2">
                <button onClick={() => setParams({}, { replace: true })} className="btn btn-outline">Clear all</button>
                {state.city !== 'All Cities' && (
                  <button onClick={() => dispatch({ type: 'city/set', city: 'All Cities' })} className="btn btn-primary">Search all cities</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6 animate-fade-up">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Filters</h3>
              <button onClick={() => setShowFilters(false)}><X className="size-5" /></button>
            </div>
            {Filters}
            <button onClick={() => setShowFilters(false)} className="btn btn-primary mt-6 w-full">Show {list.length} events</button>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
