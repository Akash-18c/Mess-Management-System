import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ChevronDown, Calendar, RefreshCw, CheckCircle2, Circle } from 'lucide-react';
import api from '../../api';
import useActivePeriod from '../../hooks/useActivePeriod';

const now = new Date();
const CUR_MONTH = now.getMonth() + 1;
const CUR_YEAR  = now.getFullYear();
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const glass = {
  background: 'rgba(255,255,255,0.04)',
  backdropFilter: 'blur(40px)',
  WebkitBackdropFilter: 'blur(40px)',
  border: '1px solid rgba(255,255,255,0.10)',
  boxShadow: '0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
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

function SectionHeader({ emoji, title, color, bg }) {
  return (
    <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: bg }}>
      <span className="text-base">{emoji}</span>
      <p className="text-sm font-bold" style={{ color }}>{title}</p>
    </div>
  );
}

function CalcRow({ label, sub, value, color, highlight }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: highlight ? 'rgba(255,255,255,0.03)' : 'transparent' }}>
      <div>
        <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.78)' }}>{label}</p>
        {sub && <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.32)' }}>{sub}</p>}
      </div>
      <p className="text-sm font-bold tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

export default function ManagerSettlement() {
  const { period } = useActivePeriod();
  const [month, setMonth] = useState(CUR_MONTH);
  const [year,  setYear]  = useState(CUR_YEAR);
  const [data,  setData]  = useState(null);
  const [loading, setLoading]   = useState(false);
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
    api.get(`/bills/settlement/${month}/${year}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const toggleCheck = async (memberId, currentPaid, type) => {
    const key = memberId.toString();
    if (toggling[key]) return;
    setToggling(t => ({ ...t, [key]: true }));
    // optimistic update
    setData(prev => {
      if (!prev) return prev;
      const update = (arr) => arr.map(m => m.memberId?.toString() === key ? { ...m, paid: !currentPaid } : m);
      return { ...prev, dueMembers: update(prev.dueMembers), refundMembers: update(prev.refundMembers) };
    });
    try {
      await api.patch(`/bills/settlement/check/${month}/${year}/${memberId}`, { paid: !currentPaid, type });
    } catch {
      // revert on error
      setData(prev => {
        if (!prev) return prev;
        const revert = (arr) => arr.map(m => m.memberId?.toString() === key ? { ...m, paid: currentPaid } : m);
        return { ...prev, dueMembers: revert(prev.dueMembers), refundMembers: revert(prev.refundMembers) };
      });
    } finally {
      setToggling(t => ({ ...t, [key]: false }));
    }
  };

  const selectedLabel = `${MONTHS_FULL[month - 1]} ${year}`;
  const monthOpts = buildMonthOptions();

  return (
    <div className="space-y-4">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3 rounded-2xl p-3 px-4" style={glass}>
        <div>
          <h1 className="text-base font-bold text-white leading-tight">Month-End Settlement</h1>
          <p className="text-[10px] text-slate-500 mt-0.5">Pool · Refunds · Masi · Extra balance</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-2 rounded-xl active:scale-95 disabled:opacity-60 flex-shrink-0"
          style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.30)', WebkitTapHighlightColor: 'transparent' }}>
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* ── Month Dropdown ── */}
      <div className="relative" ref={dropRef}>
        <button onClick={() => setDropOpen(o => !o)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl"
          style={{ ...glass, border: dropOpen ? '1px solid rgba(245,158,11,0.40)' : '1px solid rgba(255,255,255,0.10)', WebkitTapHighlightColor: 'transparent' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <Calendar size={14} className="text-amber-400" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Viewing Month</p>
              <p className="text-white font-bold text-sm leading-tight">{selectedLabel}</p>
            </div>
          </div>
          <ChevronDown size={16} className="text-slate-400 transition-transform duration-200"
            style={{ transform: dropOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </button>

        {dropOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 z-[200] rounded-2xl overflow-hidden"
            style={{ background: 'rgba(8,12,24,0.97)', backdropFilter: 'blur(48px)', WebkitBackdropFilter: 'blur(48px)', border: '1px solid rgba(245,158,11,0.25)', boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}>
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(245,158,11,0.08)' }}>
              <Calendar size={12} className="text-amber-400" />
              <p className="text-[10px] font-bold text-amber-300 uppercase tracking-widest">Select Month</p>
            </div>
            <div className="max-h-64 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {monthOpts.map(({ month: m, year: y }) => {
                const isSel = m === month && y === year;
                return (
                  <button key={`${m}-${y}`}
                    onClick={() => { setMonth(m); setYear(y); setDropOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3"
                    style={{ background: isSel ? 'rgba(245,158,11,0.12)' : 'transparent', borderLeft: isSel ? '2px solid #f59e0b' : '2px solid transparent', borderBottom: '1px solid rgba(255,255,255,0.04)', WebkitTapHighlightColor: 'transparent' }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: isSel ? '#f59e0b' : '#1e293b' }} />
                    <span className="text-sm font-semibold" style={{ color: isSel ? '#fcd34d' : '#94a3b8' }}>{MONTHS_FULL[m - 1]}</span>
                    <span className="text-xs text-slate-600">{y}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className="rounded-2xl py-12 flex items-center justify-center" style={glass}>
          <RefreshCw size={20} className="animate-spin text-amber-400" />
        </div>
      )}

      {/* ── No data ── */}
      {!loading && !data && (
        <div className="rounded-2xl py-12 flex flex-col items-center gap-2" style={glass}>
          <span className="text-3xl">📊</span>
          <p className="text-slate-500 text-sm">No bill data for {selectedLabel}</p>
          <p className="text-slate-600 text-xs">Generate bills first to see settlement</p>
        </div>
      )}

      {!loading && data && (
        <>
          {/* ── STEP 1: Total Pool ── */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <SectionHeader emoji="💰" title="Step 1 — Total Money Pool" color="#60a5fa" bg="rgba(96,165,250,0.06)" />
            <CalcRow
              label="This Month's Mess Balance"
              sub="Total collected − Total expenses"
              value={`₹${data.messBalance.toFixed(2)}`}
              color={data.messBalance >= 0 ? '#34d399' : '#f87171'}
            />
            <CalcRow
              label="Previous Month Carry-Forward"
              sub="Leftover balance from last month"
              value={`₹${data.prevBalance.toFixed(2)}`}
              color={data.prevBalance >= 0 ? '#60a5fa' : '#f87171'}
            />
            <CalcRow
              label="Total Due from Members"
              sub="Sum of all pending due amounts"
              value={`+ ₹${data.totalDueCollected.toFixed(2)}`}
              color="#fbbf24"
            />
            <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(96,165,250,0.10)', borderTop: '1px solid rgba(96,165,250,0.15)' }}>
              <div>
                <p className="text-sm font-bold text-white">Total Pool Available</p>
                <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Mess balance + carry-forward + dues</p>
              </div>
              <p className="text-base font-bold tabular-nums" style={{ color: data.totalPool >= 0 ? '#60a5fa' : '#f87171' }}>₹{data.totalPool.toFixed(2)}</p>
            </div>
          </div>

          {/* ── STEP 2: Refunds ── */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <SectionHeader emoji="↩️" title="Step 2 — Refunds to Members" color="#34d399" bg="rgba(52,211,153,0.06)" />
            {data.refundMembers?.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-5">No refunds this month</p>
            ) : (
              <>
                {data.refundMembers.map((m, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: m.paid ? 'rgba(52,211,153,0.04)' : 'transparent' }}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                        style={{ background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.22)' }}>
                        {m.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: m.paid ? 'rgba(255,255,255,0.45)' : '#fff', textDecoration: m.paid ? 'line-through' : 'none' }}>{m.name}</p>
                        {m.room && <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.30)' }}>Room {m.room}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-400 tabular-nums">↩ ₹{m.amount.toFixed(2)}</p>
                        <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.30)' }}>gets refund</p>
                      </div>
                      <button
                        onClick={() => toggleCheck(m.memberId, m.paid, 'refund')}
                        disabled={toggling[m.memberId?.toString()]}
                        className="flex-shrink-0"
                        style={{ WebkitTapHighlightColor: 'transparent', opacity: toggling[m.memberId?.toString()] ? 0.5 : 1 }}>
                        {m.paid
                          ? <CheckCircle2 size={22} style={{ color: '#34d399' }} />
                          : <Circle size={22} style={{ color: 'rgba(255,255,255,0.25)' }} />}
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(52,211,153,0.08)', borderTop: '1px solid rgba(52,211,153,0.12)' }}>
                  <div>
                    <p className="text-sm font-bold text-white">Total Refund Paid Out</p>
                    <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      {data.refundMembers.filter(m => m.paid).length}/{data.refundMembers.length} refunded
                    </p>
                  </div>
                  <p className="text-base font-bold text-emerald-400 tabular-nums">− ₹{data.totalRefund.toFixed(2)}</p>
                </div>
              </>
            )}
          </div>

          {/* Balance after refund */}
          <div className="rounded-2xl px-4 py-3 flex items-center justify-between"
            style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.20)' }}>
            <div>
              <p className="text-sm font-bold text-amber-300">Balance After Refunds</p>
              <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Pool − Total refunds</p>
            </div>
            <p className="text-base font-bold tabular-nums" style={{ color: data.balAfterRefund >= 0 ? '#fbbf24' : '#f87171' }}>₹{data.balAfterRefund.toFixed(2)}</p>
          </div>

          {/* ── STEP 3: Masi Salary ── */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <SectionHeader emoji="👩‍🍳" title="Step 3 — Masi Salary" color="#c084fc" bg="rgba(167,139,250,0.06)" />
            <CalcRow
              label="Rate per Member"
              sub="Fixed ₹400 per active member"
              value={`₹${data.masiPerMember} × ${data.activeCount} members`}
              color="#c084fc"
            />
            <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(167,139,250,0.08)', borderTop: '1px solid rgba(167,139,250,0.12)' }}>
              <div>
                <p className="text-sm font-bold text-white">Masi Total Salary</p>
                <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Deducted from balance after refunds</p>
              </div>
              <p className="text-base font-bold text-violet-400 tabular-nums">− ₹{data.masiSalary.toFixed(2)}</p>
            </div>
          </div>

          {/* ── Final Extra Balance ── */}
          <div className="rounded-2xl px-4 py-4 flex items-center justify-between"
            style={{
              background: data.extraBalance >= 0 ? 'rgba(34,197,94,0.10)' : 'rgba(248,113,113,0.10)',
              border: `1px solid ${data.extraBalance >= 0 ? 'rgba(34,197,94,0.28)' : 'rgba(248,113,113,0.28)'}`,
              boxShadow: `0 4px 20px ${data.extraBalance >= 0 ? 'rgba(34,197,94,0.08)' : 'rgba(248,113,113,0.08)'}`,
            }}>
            <div>
              <p className="text-base font-bold text-white">
                {data.extraBalance >= 0 ? '✅ Extra Balance' : '⚠️ Deficit'}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {data.extraBalance >= 0 ? 'Carry forward to next month' : 'Shortfall after all deductions'}
              </p>
            </div>
            <p className="text-2xl font-bold tabular-nums" style={{ color: data.extraBalance >= 0 ? '#4ade80' : '#f87171' }}>
              ₹{Math.abs(data.extraBalance).toFixed(2)}
            </p>
          </div>

          {/* ── Due Checklist ── */}
          {data.dueMembers?.length > 0 && (
            <div className="rounded-2xl overflow-hidden" style={glass}>
              <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(248,113,113,0.06)' }}>
                <span className="text-base">📋</span>
                <p className="text-sm font-bold text-red-300">Due Collection Checklist</p>
                <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
                  {data.dueMembers.filter(m => m.paid).length}/{data.dueMembers.length} collected
                </span>
              </div>
              <div className="px-4 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Tap ✓ when you collect due from a member</p>
              </div>
              {data.dueMembers.map((m, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: i < data.dueMembers.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', background: m.paid ? 'rgba(52,211,153,0.04)' : 'transparent' }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                      style={{ background: m.paid ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.12)', border: `1px solid ${m.paid ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.22)'}` }}>
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: m.paid ? 'rgba(255,255,255,0.45)' : '#fff', textDecoration: m.paid ? 'line-through' : 'none' }}>{m.name}</p>
                      {m.room && <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.30)' }}>Room {m.room}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold tabular-nums" style={{ color: m.paid ? '#34d399' : '#f87171' }}>₹{m.amount.toFixed(2)}</p>
                      <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.30)' }}>{m.paid ? 'collected ✓' : 'pending'}</p>
                    </div>
                    <button
                      onClick={() => toggleCheck(m.memberId, m.paid, 'due')}
                      disabled={toggling[m.memberId?.toString()]}
                      className="flex-shrink-0"
                      style={{ WebkitTapHighlightColor: 'transparent', opacity: toggling[m.memberId?.toString()] ? 0.5 : 1 }}>
                      {m.paid
                        ? <CheckCircle2 size={22} style={{ color: '#34d399' }} />
                        : <Circle size={22} style={{ color: 'rgba(255,255,255,0.25)' }} />}
                    </button>
                  </div>
                </div>
              ))}
              {/* Summary bar */}
              <div className="px-4 py-3 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.03)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-xs font-semibold text-slate-400">
                  Collected: <span className="text-emerald-400">₹{data.dueMembers.filter(m => m.paid).reduce((s, m) => s + m.amount, 0).toFixed(2)}</span>
                </p>
                <p className="text-xs font-semibold text-slate-400">
                  Pending: <span className="text-red-400">₹{data.dueMembers.filter(m => !m.paid).reduce((s, m) => s + m.amount, 0).toFixed(2)}</span>
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
