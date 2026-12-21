import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, X, Pencil, Trash2, Wheat } from 'lucide-react';
import api from '../../api';

const now = new Date();
const EMPTY = { description: '', price: '', status: 'Due', date: now.toISOString().slice(0, 10) };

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

const ACCENT = { color: '#fbbf24', bg: 'rgba(251,191,36,0.18)', border: 'rgba(251,191,36,0.40)' };

export default function ManagerRiceBag() {
  const month = now.getMonth() + 1;
  const year  = now.getFullYear();
  const [entries, setEntries] = useState([]);
  const [modal,   setModal]   = useState(false);
  const [editId,  setEditId]  = useState(null);
  const [form,    setForm]    = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    api.get(`/ricebag/${month}/${year}`).then(r => setEntries(r.data)).catch(() => {});
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setModal(true); };
  const openEdit = (e) => {
    setForm({ description: e.description, price: e.price, status: e.status, date: e.date?.slice(0, 10) });
    setEditId(e._id);
    setModal(true);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/ricebag/${editId}`, { status: form.status, description: form.description });
        toast.success('Updated');
      } else {
        await api.post('/ricebag', { ...form, price: +form.price, month, year });
        toast.success('Rice bag entry added');
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  const deleteEntry = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    await api.delete(`/ricebag/${id}`);
    toast.success('Deleted');
    load();
  };

  const total = entries.reduce((s, e) => s + e.price, 0);
  const due   = entries.filter(e => e.status === 'Due').reduce((s, e) => s + e.price, 0);

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="rounded-2xl p-4" style={glass}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: ACCENT.bg, border: `1px solid ${ACCENT.border}` }}>
              <Wheat size={20} style={{ color: ACCENT.color }} />
            </div>
            <div>
              <h1 className="font-bold text-white text-base">Rice Bag</h1>
              <p className="text-slate-400 text-xs">Purchase records for this month</p>
            </div>
          </div>
          <button onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold active:scale-95 transition-transform flex-shrink-0"
            style={{ background: ACCENT.bg, border: `1px solid ${ACCENT.border}`, color: ACCENT.color }}>
            <Plus size={15} /> Add
          </button>
        </div>
      </div>

      {/* Summary */}
      {entries.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Entries', value: entries.length, color: ACCENT.color, border: ACCENT.border },
            { label: 'Total',   value: `₹${total.toFixed(0)}`, color: '#34d399', border: 'rgba(52,211,153,0.30)' },
            { label: 'Due',     value: `₹${due.toFixed(0)}`,   color: '#f87171', border: 'rgba(248,113,113,0.30)' },
          ].map(({ label, value, color, border }) => (
            <div key={label} className="rounded-2xl p-3 text-center" style={{ ...glass, border: `1px solid ${border}` }}>
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">{label}</p>
              <p className="text-lg font-bold" style={{ color }}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* List */}
      {entries.length === 0 ? (
        <div className="rounded-2xl p-12 text-center" style={glass}>
          <Wheat size={36} className="text-slate-500 mx-auto mb-3" />
          <p className="text-white font-semibold text-sm">No rice bag entries</p>
          <p className="text-slate-500 text-xs mt-1">Tap "Add" to record a purchase</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e._id} className="rounded-2xl px-4 py-3 flex items-center gap-3" style={glass}>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{e.description || '—'}</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                e.status === 'Paid'
                  ? 'bg-green-500/15 text-green-400 border border-green-500/25'
                  : 'bg-red-500/15 text-red-400 border border-red-500/25'
              }`}>{e.status}</span>
              <span className="text-base font-bold flex-shrink-0" style={{ color: ACCENT.color }}>₹{e.price.toFixed(0)}</span>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => openEdit(e)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95"
                  style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.30)', color: '#60a5fa' }}>
                  <Pencil size={13} />
                </button>
                <button onClick={() => deleteEntry(e._id)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95"
                  style={{ background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.30)', color: '#f87171' }}>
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
              <h2 className="font-bold text-white text-sm">{editId ? 'Update Entry' : 'Add Rice Bag'}</h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1.5 block">Description</label>
                <input style={inputStyle} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. 25kg Sona Masoori" />
              </div>
              {!editId && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1.5 block">Price (₹)</label>
                    <input style={inputStyle} type="number" step="0.01" min="0"
                      value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1.5 block">Date</label>
                    <input style={{ ...inputStyle, colorScheme: 'dark' }} type="date"
                      value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
                  </div>
                </div>
              )}
              {/* Status toggle */}
              <div>
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2 block">Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Due', 'Paid'].map(s => (
                    <button key={s} type="button" onClick={() => setForm({ ...form, status: s })}
                      className="py-3 rounded-xl text-sm font-bold active:scale-95 transition-all"
                      style={{
                        background: form.status === s
                          ? (s === 'Paid' ? 'rgba(52,211,153,0.18)' : 'rgba(248,113,113,0.18)')
                          : 'rgba(255,255,255,0.05)',
                        border: form.status === s
                          ? (s === 'Paid' ? '1px solid rgba(52,211,153,0.45)' : '1px solid rgba(248,113,113,0.45)')
                          : '1px solid rgba(255,255,255,0.10)',
                        color: form.status === s
                          ? (s === 'Paid' ? '#34d399' : '#f87171')
                          : '#64748b',
                      }}>
                      {s === 'Paid' ? '✓ Paid' : '⏳ Due'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95 transition-transform"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95 transition-transform"
                  style={{ background: ACCENT.bg, border: `1px solid ${ACCENT.border}`, color: ACCENT.color, opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Saving…' : editId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
