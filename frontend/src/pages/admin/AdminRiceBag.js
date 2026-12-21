import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Pencil, X, Wheat } from 'lucide-react';
import api from '../../api';

const now = new Date();
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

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

export default function AdminRiceBag() {
  const [month,     setMonth]     = useState(now.getMonth() + 1);
  const [year,      setYear]      = useState(now.getFullYear());
  const [entries,   setEntries]   = useState([]);
  const [editEntry, setEditEntry] = useState(null);
  const [form,      setForm]      = useState({ status: 'Due', description: '' });
  const [loading,   setLoading]   = useState(false);

  const load = useCallback(() => {
    api.get(`/ricebag/${month}/${year}`).then(r => setEntries(r.data)).catch(() => {});
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const openEdit = (e) => { setEditEntry(e); setForm({ status: e.status, description: e.description }); };

  const handleUpdate = async (ev) => {
    ev.preventDefault();
    setLoading(true);
    try {
      await api.put(`/ricebag/${editEntry._id}`, { status: form.status, description: form.description });
      toast.success('Updated');
      setEditEntry(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  const total = entries.reduce((s, e) => s + e.price, 0);
  const due   = entries.filter(e => e.status === 'Due').reduce((s, e) => s + e.price, 0);

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="rounded-2xl p-4" style={glass}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: ACCENT.bg, border: `1px solid ${ACCENT.border}` }}>
              <Wheat size={20} style={{ color: ACCENT.color }} />
            </div>
            <div>
              <h1 className="font-bold text-white text-base">Rice Bag</h1>
              <p className="text-slate-400 text-xs">View &amp; update payment status</p>
            </div>
          </div>
          {/* Month / Year selectors */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="glass-select-wrap" style={{ minWidth: 80 }}>
              <select className="glass-select" style={{ padding: '8px 32px 8px 12px', fontSize: '13px', width: 'auto' }}
                value={month} onChange={e => setMonth(+e.target.value)}>
                {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div className="glass-select-wrap" style={{ minWidth: 76 }}>
              <select className="glass-select" style={{ padding: '8px 32px 8px 12px', fontSize: '13px', width: 'auto' }}
                value={year} onChange={e => setYear(+e.target.value)}>
                {[year - 1, year, year + 1].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      {entries.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Entries', value: entries.length,       color: ACCENT.color, border: ACCENT.border },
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
          <p className="text-slate-500 text-xs mt-1">Entries added by manager will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e._id} className="rounded-2xl px-4 py-3 flex items-center gap-3" style={glass}>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">{e.description || '—'}</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {e.addedBy?.name && <span className="text-slate-500"> · {e.addedBy.name}</span>}
                </p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                e.status === 'Paid'
                  ? 'bg-green-500/15 text-green-400 border border-green-500/25'
                  : 'bg-red-500/15 text-red-400 border border-red-500/25'
              }`}>{e.status}</span>
              <span className="text-base font-bold flex-shrink-0" style={{ color: ACCENT.color }}>₹{e.price.toFixed(0)}</span>
              <button onClick={() => openEdit(e)}
                className="w-8 h-8 rounded-xl flex items-center justify-center active:scale-95 flex-shrink-0"
                style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.30)', color: '#60a5fa' }}>
                <Pencil size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editEntry && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl overflow-hidden" style={modalGlass}>
            <div className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
              <h2 className="font-bold text-white text-sm">Update Entry</h2>
              <button onClick={() => setEditEntry(null)}
                className="w-8 h-8 flex items-center justify-center rounded-xl"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="px-5 py-4 space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1.5 block">Description</label>
                <input style={inputStyle} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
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
                <button type="button" onClick={() => setEditEntry(null)}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', color: '#94a3b8' }}>
                  Cancel
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 rounded-xl text-sm font-bold active:scale-95"
                  style={{ background: ACCENT.bg, border: `1px solid ${ACCENT.border}`, color: ACCENT.color, opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Saving…' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
