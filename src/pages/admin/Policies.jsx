import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Eye, FileText, PenLine, RotateCcw } from 'lucide-react';
import RichText, { legalVars } from '../../components/RichText';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { LEGAL_DOCS } from '../../data/legal';
import { cn, fmtDateTime } from '../../lib/utils';

const HELP = [
  ['## Heading', 'section heading'],
  ['### Sub-heading', 'smaller heading'],
  ['- item', 'bullet list'],
  ['1. item', 'numbered list'],
  ['**text**', 'bold'],
  ['blank line', 'new paragraph'],
];
const VARS = ['company', 'email', 'phone', 'address', 'website', 'grievanceOfficer', 'cancellationHours'];

export default function AdminPolicies() {
  const { settings, dispatch } = useStore();
  const [tab, setTab] = useState('terms');
  const [drafts, setDrafts] = useState(settings.legal);
  const [view, setView] = useState('edit');
  const [saved, setSaved] = useState('');

  const doc = LEGAL_DOCS.find((d) => d.id === tab);
  const draft = drafts[tab];
  const dirty = (id) => drafts[id].title !== settings.legal[id].title || drafts[id].body !== settings.legal[id].body;
  const set = (patch) => { setDrafts((d) => ({ ...d, [tab]: { ...d[tab], ...patch } })); setSaved(''); };

  const save = () => {
    const value = { ...draft, title: draft.title.trim() || doc.title, updatedAt: new Date().toISOString() };
    dispatch({ type: 'settings/save', section: 'legal', value: { [tab]: value } });
    setDrafts((d) => ({ ...d, [tab]: value }));
    setSaved(`${doc.label} published.`);
  };
  const restore = () => {
    if (window.confirm(`Replace the ${doc.label.toLowerCase()} text with the original template? You can still review it before saving.`)) set({ title: doc.title, body: doc.template });
  };

  return (
    <>
      <PageHeader
        title="Policies"
        subtitle="Terms & conditions, privacy policy and refund policy shown on the public site"
        actions={
          <>
            <Link to={doc.path} target="_blank" className="btn btn-outline"><Eye className="size-4" /> View on site</Link>
            <button onClick={save} disabled={!dirty(tab)} className="btn btn-primary">Publish changes</button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {LEGAL_DOCS.map((d) => (
          <button key={d.id} onClick={() => { setTab(d.id); setSaved(''); }} className={cn('flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition', tab === d.id ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50')}>
            <FileText className="size-4" /> {d.label}
            {dirty(d.id) && <span className="size-2 rounded-full bg-amber-400" title="Unsaved changes" />}
          </button>
        ))}
      </div>

      {saved && <p className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><CircleCheck className="size-4" /> {saved}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3">
            <div className="flex rounded-xl bg-zinc-100 p-1 text-sm font-medium">
              <button onClick={() => setView('edit')} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5', view === 'edit' ? 'bg-white shadow' : 'text-zinc-500')}><PenLine className="size-4" /> Edit</button>
              <button onClick={() => setView('preview')} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5', view === 'preview' ? 'bg-white shadow' : 'text-zinc-500')}><Eye className="size-4" /> Preview</button>
            </div>
            <p className="text-xs text-zinc-400">Last published {fmtDateTime(settings.legal[tab].updatedAt)}</p>
            <button onClick={restore} className="btn btn-ghost btn-sm ml-auto"><RotateCcw className="size-3.5" /> Restore template</button>
          </div>
          <div className="p-5">
            <label className="label">Page title</label>
            <input value={draft.title} onChange={(e) => set({ title: e.target.value })} className="input mb-4" />
            {view === 'edit' ? (
              <>
                <label className="label">Content</label>
                <textarea value={draft.body} onChange={(e) => set({ body: e.target.value })} rows={26} className="input font-mono text-[13px] leading-relaxed" spellCheck />
              </>
            ) : (
              <div className="rounded-xl border bg-zinc-50/50 p-6">
                <h1 className="text-2xl font-bold">{draft.title}</h1>
                <div className="mt-6"><RichText text={draft.body} vars={legalVars(settings)} /></div>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="card p-5 text-sm">
            <h3 className="font-semibold">Formatting</h3>
            <dl className="mt-3 space-y-1.5">
              {HELP.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3"><dt className="font-mono text-xs text-zinc-700">{k}</dt><dd className="text-zinc-500">{v}</dd></div>
              ))}
            </dl>
          </section>
          <section className="card p-5 text-sm">
            <h3 className="font-semibold">Placeholders</h3>
            <p className="mt-1 text-zinc-500">Filled in from Settings → Company, so contact details stay in one place.</p>
            <ul className="mt-3 space-y-1.5">
              {VARS.map((v) => (
                <li key={v} className="flex justify-between gap-3">
                  <code className="text-xs text-brand-700">{`{{${v}}}`}</code>
                  <span className="truncate text-xs text-zinc-500">{String(legalVars(settings)[v])}</span>
                </li>
              ))}
            </ul>
          </section>
          <p className="px-1 text-xs text-zinc-400">These are starter templates. Have a lawyer review them for your business before launch.</p>
        </aside>
      </div>
    </>
  );
}
