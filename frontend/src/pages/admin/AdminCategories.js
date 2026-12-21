import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Tag } from 'lucide-react';
import api from '../../api';

const DEFAULTS = ['Rice Bag', 'Gas Cylinder', 'Fuel', 'Utensils', 'Maintenance', 'Miscellaneous', 'Internet', 'Water', 'Electricity'];

const glass = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(20px) saturate(1.4)',
  WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 24px rgba(0,0,0,0.4)',
};

const modalGlass = {
  background: 'rgba(10,15,30,0.96)',
  backdropFilter: 'blur(48px)',
  WebkitBackdropFilter: 'blur(48px)',
  border: '1px solid rgba(255,255,255,0.14)',
  boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
};

const inputStyle = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.16)',
  color: '#fff',
  borderRadius: '12px',
  padding: '11px 14px',
  fontSize: '14px',
  width: '100%',
  outline: 'none',
};

export default function AdminCategories() {
  const [cats,    setCats]    = useState([]);
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState({ name: '', type: 'other' });
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/admin/categories').then(r => setCats(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', form);
        toast.success('Category added');
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this category?')) return;
    await api.delete(`/admin/categories/${id}`);
    toast.success('Category removed');
    load();
  };

  const seedDefaults = async () => {
    for (const name of DEFAULTS) {
      try { await api.post('/admin/categories', { name, type: 'other' }); } catch {}
    }
    toast.success('Default categories added');
    load();
  };

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="rounded-2xl p-4" style={glass}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(96,165,250,0.18)', border: '1px solid rgba(96,165,250,0.35)' }}>
              <Tag size={20} style={{ color: '#60a5fa' }} />
            </div>
            <div>
              <h1 className="font-bold text-white text-base">Expense Categories</h1>
              <p className="text-slate-400 text-xs">Manage categories for managers</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {cats.length === 0 && (
              <button onClick={seedDefaults}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold active:scale-95"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                Seed Defaults
              </button>
            )}
            <button onClick={() => { setEditing(null); setForm({ name: '', type: 'other' }); setModal(true); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold active:scale-95 transition-transform"
              style={{ background: 'rgba(96,165,250,0.18)', border: '1px solid rgba(96,165,250,0.40)', color: '#60a5fa' }}>
              <Plus size={15} /> Add
            </button>
          </div>
        </div>
      </div>

      {/* Category Cards */}
      {cats.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={glass}>
          <Tag size={36} className="text-slate-500 mx-auto mb-3" />
          <p className="text-white font-semibold text-sm">No categories yet</p>
          <p className="text-slate-500 text-xs mt-1">Click "Seed Defaults" to add common ones</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cats.map(c => (
            <div key={c._id} className="rounded-2xl px-4 py-3 flex items-center justify-between gap-3" style={glass}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.25)', color: '#60a5fa' }}>
                  {c.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{c.name}</p>
                  <span className={`text-xs font-medium ${c.type === 'grocery' ? 'text-green-400' : 'text-amber-400'}`}>{c.type}</span>
                </div>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => { setEditing(c._id); setForm({ name: c.name, type: c.type }); setModal(true); }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95"
                  style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.22)', color: '#60a5fa' }}>
                  <Pencil size={13} />
                </button>
                <button onClick={() => handleDelete(c._id)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95"
                  style={{ background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.22)', color: '#f87171' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl overflow-hidden" style={modalGlass}>
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
              <h2 className="font-bold text-white text-sm">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1.5 block">Name</label>
                <input style={inputStyle} value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })} required
                  placeholder="e.g. Gas Cylinder" />
              </div>
              {/* Type toggle */}
              <div>
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2 block">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { val: 'other',   label: '📦 Other',   color: '#fbbf24', bg: 'rgba(251,191,36,0.18)', border: 'rgba(251,191,36,0.45)' },
                    { val: 'grocery', label: '🛒 Grocery', color: '#34d399', bg: 'rgba(52,211,153,0.18)',  border: 'rgba(52,211,153,0.45)' },
                  ].map(t => (
                    <button key={t.val} type="button" onClick={() => setForm({ ...form, type: t.val })}
                      className="py-3 rounded-xl text-sm font-bold active:scale-95 transition-all"
                      style={{
                        background: form.type === t.val ? t.bg : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${form.type === t.val ? t.border : 'rgba(255,255,255,0.10)'}`,
                        color: form.type === t.val ? t.color : '#64748b',
                      }}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95"
                  style={{ background: 'rgba(96,165,250,0.20)', border: '1px solid rgba(96,165,250,0.45)', color: '#60a5fa', opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Saving…' : editing ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
