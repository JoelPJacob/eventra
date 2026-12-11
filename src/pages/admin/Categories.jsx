import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import CategoryIcon, { ICONS } from '../../components/CategoryIcon';
import { ART, CategoryArt } from '../../components/CategoryArt';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { cn, slugify } from '../../lib/utils';

const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#eab308', '#10b981', '#ef4444', '#f97316', '#06b6d4', '#3b82f6', '#a855f7', '#d946ef', '#84cc16'];

export default function AdminCategories() {
  const { state, dispatch } = useStore();
  const [edit, setEdit] = useState(null);
  const [error, setError] = useState('');

  const count = (id) => state.events.filter((e) => e.categoryId === id).length;
  const openNew = () => { setError(''); setEdit({ id: '', name: '', icon: 'Sparkles', art: 'ticket', color: COLORS[0], isNew: true }); };

  const save = () => {
    if (!edit.name.trim()) return setError('Name is required');
    const id = edit.isNew ? slugify(edit.name) : edit.id;
    if (edit.isNew && state.categories.some((c) => c.id === id)) return setError('A category with this name already exists');
    dispatch({ type: 'category/save', category: { id, name: edit.name.trim(), icon: edit.icon, art: edit.art, color: edit.color } });
    setEdit(null);
  };
  const remove = (c) => {
    if (count(c.id)) return alert(`"${c.name}" has ${count(c.id)} events. Move them to another category first.`);
    if (window.confirm(`Delete category "${c.name}"?`)) dispatch({ type: 'category/delete', id: c.id });
  };

  return (
    <>
      <PageHeader title="Categories" subtitle="Organise events and power the browse menu" actions={<button onClick={openNew} className="btn btn-primary"><Plus className="size-4" /> New category</button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {state.categories.map((c) => (
          <div key={c.id} className="card flex items-center gap-4 p-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: `linear-gradient(to bottom, #fff, ${c.color}2e)` }}>
              <CategoryArt art={c.art} className="size-10" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="flex items-center gap-1.5 text-sm text-zinc-500"><CategoryIcon name={c.icon} className="size-3.5" style={{ color: c.color }} /> {count(c.id)} events</p>
            </div>
            <button onClick={() => { setError(''); setEdit({ ...c }); }} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"><Pencil className="size-4" /></button>
            <button onClick={() => remove(c)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.isNew ? 'New category' : 'Edit category'}
        footer={<><button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button><button onClick={save} className="btn btn-primary">Save</button></>}
      >
        {edit && (
          <div className="space-y-5">
            <div>
              <label className="label">Name</label>
              <input autoFocus value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="input" placeholder="e.g. Kids & Family" />
              {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
            </div>
            <div>
              <label className="label">3D illustration <span className="font-normal text-zinc-400">(Explore events tiles)</span></label>
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                {ART.map((k) => (
                  <button key={k} type="button" onClick={() => setEdit({ ...edit, art: k })} title={k.replace(/-/g, ' ')} className={cn('grid aspect-square place-items-center rounded-xl border p-1.5 transition', edit.art === k ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/20' : 'hover:bg-zinc-50')}>
                    <CategoryArt art={k} className="size-full" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Small icon <span className="font-normal text-zinc-400">(menus and chips)</span></label>
              <div className="grid grid-cols-7 gap-2">
                {Object.keys(ICONS).map((k) => (
                  <button key={k} type="button" onClick={() => setEdit({ ...edit, icon: k })} title={k} className={cn('grid aspect-square place-items-center rounded-xl border', edit.icon === k ? 'border-brand-600 bg-brand-50 text-brand-700' : 'hover:bg-zinc-50')}>
                    <CategoryIcon name={k} className="size-5" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Colour</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setEdit({ ...edit, color: c })} className={cn('size-8 rounded-full ring-offset-2', edit.color === c && 'ring-2 ring-zinc-900')} style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
