import { useState } from 'react';
import { MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import Img from '../../components/Img';
import Modal from '../../components/Modal';
import { PageHeader } from '../../layouts/AdminLayout';
import { useStore } from '../../store/StoreContext';
import { CITIES } from '../../data/seed';
import { uid } from '../../lib/utils';

export default function AdminVenues() {
  const { state, dispatch } = useStore();
  const [edit, setEdit] = useState(null);
  const [city, setCity] = useState('');
  const [error, setError] = useState('');

  const list = state.venues.filter((v) => !city || v.city === city);
  const count = (id) => state.events.filter((e) => e.venueId === id).length;

  const save = () => {
    if (!edit.name.trim() || !edit.address.trim()) return setError('Name and address are required');
    dispatch({ type: 'venue/save', venue: { ...edit, id: edit.id || uid('v_'), name: edit.name.trim(), capacity: Number(edit.capacity) || 0 } });
    setEdit(null);
  };
  const remove = (v) => {
    if (count(v.id)) return alert(`"${v.name}" is used by ${count(v.id)} events.`);
    if (window.confirm(`Delete venue "${v.name}"?`)) dispatch({ type: 'venue/delete', id: v.id });
  };
  const field = (k, label, props = {}) => (
    <div>
      <label className="label">{label}</label>
      <input value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} className="input" {...props} />
    </div>
  );

  return (
    <>
      <PageHeader
        title="Venues"
        subtitle={`${state.venues.length} venues across ${new Set(state.venues.map((v) => v.city)).size} cities`}
        actions={
          <>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="input w-auto">
              <option value="">All cities</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <button onClick={() => { setError(''); setEdit({ id: '', name: '', city: CITIES[0], address: '', capacity: 500, image: '' }); }} className="btn btn-primary">
              <Plus className="size-4" /> New venue
            </button>
          </>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => (
          <div key={v.id} className="card overflow-hidden">
            <Img src={v.image} alt="" className="h-36 w-full object-cover" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{v.name}</p>
                  <p className="text-sm font-medium text-brand-700">{v.city}</p>
                </div>
                <div className="flex">
                  <button onClick={() => { setError(''); setEdit({ ...v }); }} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"><Pencil className="size-4" /></button>
                  <button onClick={() => remove(v)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                </div>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-sm text-zinc-500"><MapPin className="mt-0.5 size-3.5 shrink-0" /> {v.address}</p>
              <div className="mt-3 flex gap-4 text-xs text-zinc-500">
                <span className="flex items-center gap-1"><Users className="size-3.5" /> {Number(v.capacity).toLocaleString('en-IN')} capacity</span>
                <span>{count(v.id)} events</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit venue' : 'New venue'}
        footer={<><button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button><button onClick={save} className="btn btn-primary">Save venue</button></>}
      >
        {edit && (
          <div className="grid gap-4">
            {field('name', 'Venue name', { autoFocus: true })}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">City</label>
                <select value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} className="input">
                  {CITIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              {field('capacity', 'Capacity', { type: 'number', min: 0 })}
            </div>
            {field('address', 'Full address')}
            {field('image', 'Image URL', { placeholder: 'https://…' })}
            {error && <p className="text-sm text-rose-600">{error}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
