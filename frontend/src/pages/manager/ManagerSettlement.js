import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ChevronDown, Calendar, RefreshCw, CheckCircle2, Circle, TrendingUp, ArrowDownLeft, Wallet, Users, Zap } from 'lucide-react';
import api from '../../api';
import useActivePeriod from '../../hooks/useActivePeriod';
import toast from 'react-hot-toast';

const now = new Date();
const CUR_MONTH = now.getMonth() + 1;
const CUR_YEAR  = now.getFullYear();
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const glass = {
  background: 'rgba(255,255,255,0.04)',
  backdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
  WebkitBackdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
  border: '1px solid rgba(255,255,255,0.35)',
  boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.6), inset 0 -1px 1px rgba(255,255,255,0.2), inset 0 0 18px rgba(255,255,255,0.08), 0 12px 32px rgba(0,0,0,0.45)',
};

function buildMonthOptions() {
  const opts = [];
  for (let i = 12; i >= 0; i--) {
    let m = CUR_MONTH - i, y = CUR_YEAR;
    while (m <= 0) { m += 12; y--; }
    opts.push({ month: m, year: y });
  }
  return opts;
}

// thin left-bar row inside a card
function LineRow({ label, value, color, op = false }) {
  return (
    <div className="flex items-center justify-between py-2 px-4"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.045)' }}>
      <p className="text-xs font-medium" style={{ color: op ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.68)' }}>{label}</p>
      <p className="text-xs font-bold tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

// accent total row at bottom of a card
function TotalRow({ label, value, color, bg }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5"
      style={{ background: bg, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
      <p className="text-xs font-bold text-white">{label}</p>
      <p className="text-sm font-bold tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

export default function ManagerSettlement() {
  const { period } = useActivePeriod();
  const [month, setMonth] = useState(CUR_MONTH);
  const [year,  setYear]  = useState(CUR_YEAR);
  const [data,  setData]  = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [generating, setGenerating] = useState(false);
  const [toggling, setToggling] = useState({});
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    if (period) { setMonth(period.month); setYear(period.year); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period?.month, period?.year]);

  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', h);
    document.addEventListener('touchstart', h);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('touchstart', h); };
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setData(null);
    api.get(`/bills/settlement/${month}/${year}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [month, year]);

  const generate = async () => {
    setGenerating(true);
    try {
      await api.post(`/bills/generate/${month}/${year}`);
      toast.success('Bills generated!');
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to generate');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => { load(); }, [load]);

  const toggleCheck = async (memberId, currentPaid, type) => {
    const key = memberId.toString();
    if (toggling[key]) return;
    setToggling(t => ({ ...t, [key]: true }));
    setData(prev => {
      if (!prev) return prev;
      const upd = arr => arr.map(m => m.memberId?.toString() === key ? { ...m, paid: !currentPaid } : m);
      return { ...prev, dueMembers: upd(prev.dueMembers), refundMembers: upd(prev.refundMembers) };
    });
    try {
      await api.patch(`/bills/settlement/check/${month}/${year}/${memberId}`, { paid: !currentPaid, type });
    } catch {
      setData(prev => {
        if (!prev) return prev;
        const rev = arr => arr.map(m => m.memberId?.toString() === key ? { ...m, paid: currentPaid } : m);
        return { ...prev, dueMembers: rev(prev.dueMembers), refundMembers: rev(prev.refundMembers) };
      });
    } finally {
      setToggling(t => ({ ...t, [key]: false }));
    }
  };

  const selectedLabel = `${MONTHS_FULL[month - 1]} ${year}`;
  const monthOpts = buildMonthOptions();

  return (
    <div className="space-y-3">

      {/* ── Header ── */}
      <div className="rounded-2xl overflow-hidden" style={{ ...glass, position: 'relative' }}>
        <div className="flex items-center justify-between px-4 py-3.5">
          <div>
            <p className="text-base font-bold text-white leading-tight tracking-tight">Settlement</p>
            <p className="text-[10px] mt-0.5 font-medium" style={{ color: 'rgba(255,255,255,0.35)' }}>{selectedLabel} · Month-end calculation</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={generate} disabled={generating || loading}
              className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl active:scale-95 disabled:opacity-50 flex-shrink-0"
              style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.30)', color: '#a5b4fc', WebkitTapHighlightColor: 'transparent' }}>
              <Zap size={11} className={generating ? 'animate-pulse' : ''} />
              {generating ? 'Generating…' : 'Generate'}
            </button>
            <button onClick={load} disabled={loading}
              className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl active:scale-95 disabled:opacity-50 flex-shrink-0"
              style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)', color: '#fbbf24', WebkitTapHighlightColor: 'transparent' }}>
              <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* ── Month Dropdown ── */}
      <div className="relative" ref={dropRef}>
        <button onClick={() => setDropOpen(o => !o)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl"
          style={{ ...glass, border: dropOpen ? '1px solid rgba(245,158,11,0.35)' : '1px solid rgba(255,255,255,0.09)', WebkitTapHighlightColor: 'transparent' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.22)' }}>
              <Calendar size={13} className="text-amber-400" />
            </div>
            <p className="text-sm font-bold text-white">{selectedLabel}</p>
          </div>
          <ChevronDown size={14} className="text-slate-500 transition-transform duration-200"
            style={{ transform: dropOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </button>

        {dropOpen && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-[200] rounded-2xl overflow-hidden"
            style={{ background: 'rgba(6,10,20,0.98)', backdropFilter: 'blur(48px)', WebkitBackdropFilter: 'blur(48px)', border: '1px solid rgba(245,158,11,0.20)', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}>
            <div className="px-4 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(245,158,11,0.06)' }}>
              <p className="text-[9px] font-bold text-amber-400 uppercase tracking-widest">Select Month</p>
            </div>
            <div className="max-h-56 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {monthOpts.map(({ month: m, year: y }) => {
                const isSel = m === month && y === year;
                return (
                  <button key={`${m}-${y}`}
                    onClick={() => { setMonth(m); setYear(y); setDropOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5"
                    style={{ background: isSel ? 'rgba(245,158,11,0.10)' : 'transparent', borderLeft: isSel ? '2px solid #f59e0b' : '2px solid transparent', borderBottom: '1px solid rgba(255,255,255,0.04)', WebkitTapHighlightColor: 'transparent' }}>
                    <span className="text-sm font-semibold" style={{ color: isSel ? '#fcd34d' : '#64748b' }}>{MONTHS_FULL[m - 1].slice(0, 3)}</span>
                    <span className="text-xs" style={{ color: isSel ? '#fbbf24' : '#334155' }}>{y}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Skeleton ── */}
      {loading && (
        <div className="space-y-3">
          {[1,2,3].map(k => (
            <div key={k} className="rounded-2xl p-4 space-y-3" style={glass}>
              <div className="h-3 w-24 rounded-lg animate-pulse" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="h-4 rounded-lg animate-pulse" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="h-4 rounded-lg animate-pulse" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="h-5 w-1/2 rounded-lg animate-pulse" style={{ background: 'rgba(255,255,255,0.07)' }} />
            </div>
          ))}
        </div>
      )}

      {/* ── No data ── */}
      {!loading && !data && (
        <div className="rounded-2xl py-10 flex flex-col items-center gap-3" style={glass}>
          <p className="text-slate-400 text-sm font-semibold">No data for {selectedLabel}</p>
          <p className="text-slate-600 text-xs">Generate bills first</p>
          <button onClick={generate} disabled={generating}
            className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl active:scale-95 disabled:opacity-50 mt-1"
            style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.30)', color: '#a5b4fc', WebkitTapHighlightColor: 'transparent' }}>
            <Zap size={13} className={generating ? 'animate-pulse' : ''} />
            {generating ? 'Generating…' : 'Generate Settlement'}
          </button>
        </div>
      )}

      {!loading && data && (() => {
        const dueCollected   = data.dueMembers.filter(m => m.paid).reduce((s, m) => s + m.amount, 0);
        const duePending     = data.dueMembers.filter(m => !m.paid).reduce((s, m) => s + m.amount, 0);
        const refundDone     = data.refundMembers.filter(m => m.paid).length;
        const refundTotal    = data.refundMembers.length;
        const dueProgress    = data.dueMembers.length > 0 ? (data.dueMembers.filter(m => m.paid).length / data.dueMembers.length) * 100 : 0;

        return (
          <>
            {/* ── Money Pool ── */}
            <div className="rounded-2xl overflow-hidden" style={glass}>
              <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2.5">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.25)' }}>
                  <TrendingUp size={12} className="text-blue-400" />
                </div>
                <p className="text-xs font-bold text-blue-300 uppercase tracking-widest">Money Pool</p>
              </div>
              <LineRow label="Mess Balance (collected − expenses)" value={`₹${data.messBalance.toFixed(2)}`} color={data.messBalance >= 0 ? '#34d399' : '#f87171'} />
              <LineRow label="Total Due from Members" value={`+ ₹${data.totalDueCollected.toFixed(2)}`} color="#fbbf24" />
              <TotalRow label="Total Pool" value={`₹${data.totalPool.toFixed(2)}`} color={data.totalPool >= 0 ? '#60a5fa' : '#f87171'} bg="rgba(96,165,250,0.08)" />
            </div>

            {/* ── Refunds ── */}
            <div className="rounded-2xl overflow-hidden" style={glass}>
              <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(52,211,153,0.15)', border: '1px solid rgba(52,211,153,0.25)' }}>
                    <ArrowDownLeft size={12} className="text-emerald-400" />
                  </div>
                  <p className="text-xs font-bold text-emerald-300 uppercase tracking-widest">Refunds to Members</p>
                </div>
                {refundTotal > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.20)' }}>
                    {refundDone}/{refundTotal} done
                  </span>
                )}
              </div>

              {data.refundMembers.length === 0 ? (
                <p className="text-center text-xs py-4" style={{ color: 'rgba(255,255,255,0.28)' }}>No refunds this month</p>
              ) : (
                data.refundMembers.map((m, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.045)', background: m.paid ? 'rgba(52,211,153,0.04)' : 'transparent', transition: 'background 0.2s' }}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                        style={{ background: m.paid ? 'rgba(52,211,153,0.18)' : 'rgba(255,255,255,0.07)', color: m.paid ? '#34d399' : '#94a3b8', border: `1px solid ${m.paid ? 'rgba(52,211,153,0.30)' : 'rgba(255,255,255,0.10)'}` }}>
                        {m.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: m.paid ? 'rgba(255,255,255,0.38)' : '#e2e8f0', textDecoration: m.paid ? 'line-through' : 'none' }}>{m.name}</p>
                        {m.room && <p className="text-[9px]" style={{ color: 'rgba(255,255,255,0.25)' }}>Rm {m.room}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <p className="text-sm font-bold tabular-nums" style={{ color: m.paid ? 'rgba(52,211,153,0.55)' : '#34d399' }}>₹{m.amount.toFixed(2)}</p>
                      <button onClick={() => toggleCheck(m.memberId, m.paid, 'refund')}
                        disabled={toggling[m.memberId?.toString()]}
                        style={{ WebkitTapHighlightColor: 'transparent', opacity: toggling[m.memberId?.toString()] ? 0.4 : 1, transition: 'opacity 0.15s' }}>
                        {m.paid
                          ? <CheckCircle2 size={20} style={{ color: '#34d399' }} />
                          : <Circle size={20} style={{ color: 'rgba(255,255,255,0.20)' }} />}
                      </button>
                    </div>
                  </div>
                ))
              )}
              <TotalRow label="Total Refund" value={`− ₹${data.totalRefund.toFixed(2)}`} color="#34d399" bg="rgba(52,211,153,0.07)" />
            </div>

            {/* ── Balance After Refunds ── */}
            <div className="rounded-xl px-4 py-3 flex items-center justify-between"
              style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.16)' }}>
              <div className="flex items-center gap-2">
                <div className="w-1 h-8 rounded-full flex-shrink-0" style={{ background: 'linear-gradient(180deg,#fbbf24,#f59e0b)' }} />
                <div>
                  <p className="text-xs font-bold text-amber-300">Balance After Refunds</p>
                  <p className="text-[9px] mt-0.5" style={{ color: 'rgba(255,255,255,0.30)' }}>Pool − refunds paid out</p>
                </div>
              </div>
              <p className="text-sm font-bold tabular-nums" style={{ color: data.balAfterRefund >= 0 ? '#fbbf24' : '#f87171' }}>₹{data.balAfterRefund.toFixed(2)}</p>
            </div>

            {/* ── Masi Salary ── */}
            <div className="rounded-2xl overflow-hidden" style={glass}>
              <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-2.5">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.25)' }}>
                  <Users size={12} className="text-violet-400" />
                </div>
                <p className="text-xs font-bold text-violet-300 uppercase tracking-widest">Masi Salary</p>
              </div>
              <LineRow label={`₹${data.masiPerMember} × ${data.activeCount} active members`} value={`₹${data.masiSalary.toFixed(2)}`} color="#c084fc" />
              <TotalRow label="Masi Gets" value={`− ₹${data.masiSalary.toFixed(2)}`} color="#a78bfa" bg="rgba(167,139,250,0.08)" />
            </div>

            {/* ── Extra Balance ── */}
            <div className="rounded-2xl overflow-hidden"
              style={{
                background: data.extraBalance >= 0
                  ? 'linear-gradient(135deg,rgba(16,185,129,0.12) 0%,rgba(5,150,105,0.06) 100%)'
                  : 'linear-gradient(135deg,rgba(239,68,68,0.12) 0%,rgba(185,28,28,0.06) 100%)',
                border: `1px solid ${data.extraBalance >= 0 ? 'rgba(52,211,153,0.22)' : 'rgba(248,113,113,0.22)'}`,
                boxShadow: `0 4px 24px ${data.extraBalance >= 0 ? 'rgba(16,185,129,0.10)' : 'rgba(239,68,68,0.10)'}`,
              }}>
              <div className="px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: data.extraBalance >= 0 ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)', border: `1px solid ${data.extraBalance >= 0 ? 'rgba(52,211,153,0.28)' : 'rgba(248,113,113,0.28)'}` }}>
                    <Wallet size={16} style={{ color: data.extraBalance >= 0 ? '#34d399' : '#f87171' }} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{data.extraBalance >= 0 ? 'Extra Balance' : 'Deficit'}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.38)' }}>
                      {data.extraBalance >= 0 ? 'Carry forward to next month' : 'Shortfall after all deductions'}
                    </p>
                  </div>
                </div>
                <p className="text-2xl font-bold tabular-nums" style={{ color: data.extraBalance >= 0 ? '#4ade80' : '#f87171' }}>
                  ₹{Math.abs(data.extraBalance).toFixed(2)}
                </p>
              </div>
            </div>

            {/* ── Due Collection Checklist ── */}
            {data.dueMembers?.length > 0 && (
              <div className="rounded-2xl overflow-hidden" style={glass}>
                {/* header */}
                <div className="px-4 pt-3.5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-bold text-white uppercase tracking-widest">Due Collection</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: dueProgress === 100 ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.12)', color: dueProgress === 100 ? '#34d399' : '#f87171', border: `1px solid ${dueProgress === 100 ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.22)'}` }}>
                      {data.dueMembers.filter(m => m.paid).length}/{data.dueMembers.length} collected
                    </span>
                  </div>
                  {/* progress bar */}
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${dueProgress}%`, background: dueProgress === 100 ? 'linear-gradient(90deg,#34d399,#10b981)' : 'linear-gradient(90deg,#f59e0b,#f97316)' }} />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <p className="text-[9px] font-semibold" style={{ color: '#34d399' }}>Collected ₹{dueCollected.toFixed(2)}</p>
                    <p className="text-[9px] font-semibold" style={{ color: '#f87171' }}>Pending ₹{duePending.toFixed(2)}</p>
                  </div>
                </div>

                {/* member rows */}
                {data.dueMembers.map((m, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5"
                    style={{ borderBottom: i < data.dueMembers.length - 1 ? '1px solid rgba(255,255,255,0.045)' : 'none', background: m.paid ? 'rgba(52,211,153,0.04)' : 'transparent', transition: 'background 0.2s' }}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                        style={{ background: m.paid ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.10)', color: m.paid ? '#34d399' : '#f87171', border: `1px solid ${m.paid ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.18)'}` }}>
                        {m.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: m.paid ? 'rgba(255,255,255,0.38)' : '#e2e8f0', textDecoration: m.paid ? 'line-through' : 'none' }}>{m.name}</p>
                        {m.room && <p className="text-[9px]" style={{ color: 'rgba(255,255,255,0.25)' }}>Rm {m.room}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-bold tabular-nums" style={{ color: m.paid ? 'rgba(52,211,153,0.60)' : '#f87171' }}>₹{m.amount.toFixed(2)}</p>
                        <p className="text-[9px] font-semibold" style={{ color: m.paid ? 'rgba(52,211,153,0.55)' : 'rgba(248,113,113,0.60)' }}>{m.paid ? 'collected' : 'pending'}</p>
                      </div>
                      <button onClick={() => toggleCheck(m.memberId, m.paid, 'due')}
                        disabled={toggling[m.memberId?.toString()]}
                        style={{ WebkitTapHighlightColor: 'transparent', opacity: toggling[m.memberId?.toString()] ? 0.4 : 1, transition: 'opacity 0.15s' }}>
                        {m.paid
                          ? <CheckCircle2 size={21} style={{ color: '#34d399' }} />
                          : <Circle size={21} style={{ color: 'rgba(255,255,255,0.18)' }} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}
