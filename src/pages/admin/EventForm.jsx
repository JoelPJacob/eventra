import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Video } from 'lucide-react';
import Img from '../../components/Img';
import Select from '../../components/Select';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { AGE_LIMITS, LANGUAGES, img } from '../../data/seed';
import { addDays, cn, inrPlain, slugify, toISODate, uid } from '../../lib/utils';
import { ADMIN } from '../../config';
import { parseVideo } from '../../lib/video';

const SAMPLE_IMAGES = [
  'photo-1501281668745-f7f57925c3b4', 'photo-1540039155733-5bb30b53aa14', 'photo-1492684223066-81342ee5ff30',
  'photo-1540575467063-178a50c2df87', 'photo-1555939594-58d7cb561ad1', 'photo-1503095396549-807759245b35',
].map((id) => img(id));

const blank = (state) => ({
  title: '', categoryId: state.categories[0]?.id || '', venueId: state.venues[0]?.id || '',
  date: toISODate(addDays(new Date(), 14)), time: '19:00', duration: '3 hours',
  language: 'English', ageLimit: 'All ages', image: SAMPLE_IMAGES[0], description: '',
  highlightsText: '', artistsText: '', tagsText: '', organizer: 'Eventra Live',
  tickets: [{ id: uid('t_'), name: 'General', price: 499, total: 200, sold: 0, description: '' }],
  featured: false, status: 'published', video: '',
});

export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch, getEvent } = useStore();
  const existing = id ? getEvent(id) : null;

  const [f, setF] = useState(() =>
    existing
      ? {
          ...existing,
          highlightsText: (existing.highlights || []).join('\n'),
          artistsText: (existing.artists || []).map((a) => a.name).join(', '),
          tagsText: (existing.tags || []).join(', '),
        }
      : blank(state),
  );
  const [errors, setErrors] = useState({});

  if (id && !existing) {
    return <div className="card p-10 text-center">Event not found. <Link to={`${ADMIN}/events`} className="text-brand-700">Back to events</Link></div>;
  }

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setVal = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const setTier = (i, k, v) => setF((p) => ({ ...p, tickets: p.tickets.map((t, j) => (j === i ? { ...t, [k]: v } : t)) }));
  const addTier = () => setF((p) => ({ ...p, tickets: [...p.tickets, { id: uid('t_'), name: '', price: 0, total: 100, sold: 0, description: '' }] }));
  const removeTier = (i) => setF((p) => ({ ...p, tickets: p.tickets.filter((_, j) => j !== i) }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.title.trim()) er.title = 'Title is required';
    if (!f.venueId) er.venueId = 'Select a venue';
    if (!f.tickets.length) er.tickets = 'Add at least one ticket type';
    f.tickets.forEach((t) => {
      if (!t.name.trim()) er.tickets = 'Every ticket type needs a name';
      if (Number(t.total) < Number(t.sold)) er.tickets = `"${t.name}" capacity can't be lower than tickets already sold (${t.sold})`;
    });
    if (f.video?.trim() && !parseVideo(f.video)) er.video = 'Use a YouTube link or an https link to an .mp4 / .webm file';
    setErrors(er);
    if (Object.keys(er).length) return;

    const eventId = f.id || uid('ev_');
    let slug = slugify(f.title);
    if (state.events.some((x) => x.slug === slug && x.id !== eventId)) slug += '-' + eventId.slice(-4);
    const venue = state.venues.find((v) => v.id === f.venueId);
    const prevArtists = existing?.artists || [];
    const { highlightsText, artistsText, tagsText, ...rest } = f;

    const event = {
      ...rest,
      id: eventId,
      slug,
      title: f.title.trim(),
      video: (f.video || '').trim(),
      city: venue.city,
      highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      artists: artistsText.split(',').map((s) => s.trim()).filter(Boolean)
        .map((name) => prevArtists.find((a) => a.name === name) || { name, role: 'Performer', image: '' }),
      tickets: f.tickets.map((t) => ({ ...t, name: t.name.trim(), price: Number(t.price) || 0, total: Number(t.total) || 0, sold: Number(t.sold) || 0 })),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    dispatch({ type: 'event/save', event });
    navigate(`${ADMIN}/events`);
  };

  const capacity = f.tickets.reduce((a, t) => a + (Number(t.total) || 0), 0);
  const potential = f.tickets.reduce((a, t) => a + (Number(t.total) || 0) * (Number(t.price) || 0), 0);

  return (
    <form onSubmit={submit}>
      <Link to={`${ADMIN}/events`} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> All events
      </Link>
      <PageHeader
        title={existing ? 'Edit event' : 'Create event'}
        subtitle={existing ? existing.title : 'Fill in the details below. You can save as draft and publish later.'}
        actions={
          <>
            <Link to={`${ADMIN}/events`} className="btn btn-outline">Cancel</Link>
            <button className="btn btn-primary">{existing ? 'Save changes' : 'Create event'}</button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="mb-5 font-semibold">Basic information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Event title *</label>
                <input value={f.title} onChange={set('title')} className={cn('input', errors.title && 'border-rose-400')} placeholder="e.g. Sunset Jazz Sessions" />
                {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
              </div>
              <div>
                <label className="label">Category</label>
                <Select aria-label="Category" value={f.categoryId} onChange={setVal('categoryId')} options={state.categories.map((c) => ({ value: c.id, label: c.name }))} />
              </div>
              <div>
                <label className="label">Venue *</label>
                <Select aria-label="Venue" value={f.venueId} onChange={setVal('venueId')} options={state.venues.map((v) => ({ value: v.id, label: `${v.name} – ${v.city}` }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea value={f.description} onChange={set('description')} rows={6} className="input" placeholder="Tell people what makes this event special…" />
              </div>
              <div>
                <label className="label">Organiser</label>
                <input value={f.organizer} onChange={set('organizer')} className="input" />
              </div>
              <div>
                <label className="label">Tags <span className="font-normal text-zinc-400">(comma separated)</span></label>
                <input value={f.tagsText} onChange={set('tagsText')} className="input" placeholder="Outdoor, Live band" />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h3 className="mb-5 font-semibold">Date & details</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="label">Date</label><input type="date" value={f.date} onChange={set('date')} className="input" required /></div>
              <div><label className="label">Start time</label><input type="time" value={f.time} onChange={set('time')} className="input" required /></div>
              <div><label className="label">Duration</label><input value={f.duration} onChange={set('duration')} className="input" /></div>
              <div>
                <label className="label">Language</label>
                <Select aria-label="Language" value={f.language} onChange={setVal('language')} options={LANGUAGES} />
              </div>
              <div>
                <label className="label">Age limit</label>
                <Select aria-label="Age limit" value={f.ageLimit} onChange={setVal('ageLimit')} options={AGE_LIMITS} />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Ticket types</h3>
                <p className="text-xs text-zinc-500">Capacity {capacity.toLocaleString('en-IN')} · Potential revenue {inrPlain(potential)}</p>
              </div>
              <button type="button" onClick={addTier} className="btn btn-outline btn-sm"><Plus className="size-3.5" /> Add tier</button>
            </div>
            {errors.tickets && <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{errors.tickets}</p>}
            <div className="space-y-3">
              {f.tickets.map((t, i) => (
                <div key={t.id} className="grid gap-3 rounded-xl border bg-zinc-50/50 p-4 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                  <div><label className="label text-xs">Name</label><input value={t.name} onChange={(e) => setTier(i, 'name', e.target.value)} className="input" placeholder="e.g. VIP" /></div>
                  <div><label className="label text-xs">Price (₹)</label><input type="number" min="0" value={t.price} onChange={(e) => setTier(i, 'price', e.target.value)} className="input" /></div>
                  <div><label className="label text-xs">Capacity <span className="text-zinc-400">({t.sold} sold)</span></label><input type="number" min="0" value={t.total} onChange={(e) => setTier(i, 'total', e.target.value)} className="input" /></div>
                  <div className="flex items-end">
                    <button type="button" disabled={t.sold > 0} title={t.sold > 0 ? 'Tier has sales' : 'Remove'} onClick={() => removeTier(i)} className="rounded-lg p-2.5 text-rose-500 hover:bg-rose-50 disabled:opacity-30">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="sm:col-span-3">
                    <input value={t.description || ''} onChange={(e) => setTier(i, 'description', e.target.value)} className="input" placeholder="Short description (optional) – e.g. Includes 2 drinks" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-6">
            <h3 className="mb-5 font-semibold">Line-up & highlights</h3>
            <div className="grid gap-4">
              <div>
                <label className="label">Artists / speakers <span className="font-normal text-zinc-400">(comma separated)</span></label>
                <input value={f.artistsText} onChange={set('artistsText')} className="input" placeholder="DJ Nova, The Monsoon Project" />
              </div>
              <div>
                <label className="label">Highlights <span className="font-normal text-zinc-400">(one per line)</span></label>
                <textarea value={f.highlightsText} onChange={set('highlightsText')} rows={4} className="input" placeholder={'Free parking\nFood court'} />
              </div>
            </div>
          </section>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="mb-4 font-semibold">Publishing</h3>
            <label className="label">Status</label>
            <Select
              aria-label="Status"
              value={f.status}
              onChange={setVal('status')}
              options={[{ value: 'published', label: 'Published – visible on site' }, { value: 'draft', label: 'Draft – hidden' }]}
            />
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border p-3">
              <input type="checkbox" checked={f.featured} onChange={set('featured')} className="size-4 accent-brand-600" />
              <span className="text-sm"><b>Feature on home page</b><br /><span className="text-zinc-500">Shows in the hero carousel</span></span>
            </label>
          </section>

          <section className="card p-6">
            <h3 className="mb-4 font-semibold">Cover image</h3>
            <Img src={f.image} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <label className="label mt-4">Image URL</label>
            <input value={f.image} onChange={set('image')} className="input" placeholder="https://…" />
            <p className="mt-3 text-xs text-zinc-500">Or pick a sample:</p>
            <div className="mt-2 grid grid-cols-6 gap-2">
              {SAMPLE_IMAGES.map((src) => (
                <button type="button" key={src} onClick={() => setF((p) => ({ ...p, image: src }))} className={cn('overflow-hidden rounded-lg ring-2', f.image === src ? 'ring-brand-600' : 'ring-transparent')}>
                  <Img src={src.replace('w=1200', 'w=120')} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          </section>

          <section className="card p-6">
            <h3 className="mb-1 flex items-center gap-2 font-semibold"><Video className="size-5 text-brand-600" /> Trailer video <span className="text-xs font-normal text-zinc-400">optional</span></h3>
            <p className="mb-4 text-xs text-zinc-500">Shown on the event page and in the featured carousel. Leave empty if this event has no video.</p>
            <input value={f.video || ''} onChange={set('video')} className={cn('input', errors.video && 'border-rose-400')} placeholder="https://youtube.com/watch?v=… or https://…/teaser.mp4" />
            {errors.video && <p className="mt-1 text-xs text-rose-600">{errors.video}</p>}
            {(() => {
              const v = parseVideo(f.video);
              if (!v) return null;
              return v.type === 'youtube' ? (
                <Img src={v.thumb} alt="YouTube preview" className="mt-3 aspect-video w-full rounded-xl object-cover" />
              ) : (
                <video src={v.src} muted controls playsInline preload="metadata" className="mt-3 aspect-video w-full rounded-xl bg-black" />
              );
            })()}
          </section>
        </div>
      </div>
    </form>
  );
}
