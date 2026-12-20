import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ChevronDown, Calendar, RefreshCw } from 'lucide-react';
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

function Row({ label, value, color = '#f1f5f9', sub }) {
  return (
    <div className="flex items-center justify-between py-2.5 px-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div>
        <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.75)' }}>{label}</p>
        {sub && <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{sub}</p>}
      </div>
      <p className="text-sm font-bold tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

function MemberList({ title, members, color, bg, border, emoji }) {
  if (!members?.length) return null;
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: bg, border: `1px solid ${border}` }}>
      <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: `1px solid ${border}` }}>
        <span className="text-base">{emoji}</span>
        <p className="text-sm font-bold" style={{ color }}>{title}</p>
        <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: border, color }}>{members.length}</span>
      </div>
      {members.map((m, i) => (
        <div key={i} className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: i < members.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
              {m.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{m.name}</p>
              {m.room && <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Room {m.room}</p>}
            </div>
          </div>
          <p className="text-sm font-bold tabular-nums" style={{ color }}>₹{m.amount.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}

export default function ManagerSettlement() {
  const { period } = useActivePeriod();
  const [month, setMonth] = useState(CUR_MONTH);
  const [year,  setYear]  = useState(CUR_YEAR);
  const [data,  setData]  = useState(null);
  const [loading, setLoading] = useState(false);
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

  const selectedLabel = `${MONTHS_FULL[month - 1]} ${year}`;
  const monthOpts = buildMonthOptions();

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 rounded-2xl p-3 px-4" style={glass}>
        <div>
          <h1 className="text-base font-bold text-white leading-tight">Month-End Settlement</h1>
          <p className="text-[10px] text-slate-500 mt-0.5">Refunds · Masi salary · Remaining balance</p>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-white px-3 py-2 rounded-xl active:scale-95 disabled:opacity-60 flex-shrink-0"
          style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.30)', WebkitTapHighlightColor: 'transparent' }}>
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Month Dropdown */}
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
                    className="w-full flex items-center justify-between px-4 py-3"
                    style={{ background: isSel ? 'rgba(245,158,11,0.12)' : 'transparent', borderLeft: isSel ? '2px solid #f59e0b' : '2px solid transparent', borderBottom: '1px solid rgba(255,255,255,0.04)', WebkitTapHighlightColor: 'transparent' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: isSel ? '#f59e0b' : '#1e293b' }} />
                      <span className="text-sm font-semibold" style={{ color: isSel ? '#fcd34d' : '#94a3b8' }}>{MONTHS_FULL[m - 1]}</span>
                      <span className="text-xs text-slate-600">{y}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl py-12 flex items-center justify-center" style={glass}>
          <RefreshCw size={20} className="animate-spin text-amber-400" />
        </div>
      )}

      {!loading && !data && (
        <div className="rounded-2xl py-12 flex flex-col items-center gap-2" style={glass}>
          <span className="text-3xl">📊</span>
          <p className="text-slate-500 text-sm">No bill data for {selectedLabel}</p>
          <p className="text-slate-600 text-xs">Generate bills first to see settlement</p>
        </div>
      )}

      {!loading && data && (
        <>
          {/* Step 1 — Available Balance */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(96,165,250,0.06)' }}>
              <span className="text-base">💰</span>
              <p className="text-sm font-bold text-blue-300">Step 1 — Available Balance</p>
            </div>
            <Row label="This Month's Mess Balance" value={`₹${data.messBalance.toFixed(2)}`} color={data.messBalance >= 0 ? '#34d399' : '#f87171'} sub="Total collected − Total expenses" />
            <Row label="Previous Month Carry-Forward" value={`₹${data.prevBalance.toFixed(2)}`} color={data.prevBalance >= 0 ? '#60a5fa' : '#f87171'} sub="Leftover balance from last month" />
            <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(96,165,250,0.08)' }}>
              <p className="text-sm font-bold text-white">Total Available Balance</p>
              <p className="text-base font-bold tabular-nums" style={{ color: data.availableBalance >= 0 ? '#60a5fa' : '#f87171' }}>₹{data.availableBalance.toFixed(2)}</p>
            </div>
          </div>

          {/* Step 2 — Refunds */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(52,211,153,0.06)' }}>
              <span className="text-base">↩️</span>
              <p className="text-sm font-bold text-emerald-300">Step 2 — Refunds to Members</p>
            </div>
            {data.refundMembers?.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-4">No refunds this month</p>
            ) : (
              data.refundMembers.map((m, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                      style={{ background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.22)' }}>
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{m.name}</p>
                      {m.room && <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Room {m.room}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400 tabular-nums">↩ ₹{m.amount.toFixed(2)}</p>
                    <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>gets refund</p>
                  </div>
                </div>
              ))
            )}
            <div className="flex items-center justify-between px-4 py-3" style={{ background: 'rgba(52,211,153,0.08)', borderTop: '1px solid rgba(52,211,153,0.12)' }}>
              <p className="text-sm font-bold text-white">Total Refund Paid Out</p>
              <p className="text-base font-bold text-emerald-400 tabular-nums">− ₹{data.totalRefund.toFixed(2)}</p>
            </div>
          </div>

          {/* Balance after refund */}
          <div className="rounded-2xl px-4 py-3 flex items-center justify-between" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.20)' }}>
            <div>
              <p className="text-sm font-bold text-amber-300">Balance After Refunds</p>
              <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Available − Refunds paid</p>
            </div>
            <p className="text-base font-bold tabular-nums" style={{ color: data.balAfterRefund >= 0 ? '#fbbf24' : '#f87171' }}>₹{data.balAfterRefund.toFixed(2)}</p>
          </div>

          {/* Step 3 — Masi Salary */}
          <div className="rounded-2xl overflow-hidden" style={glass}>
            <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(167,139,250,0.06)' }}>
              <span className="text-base">👩‍🍳</span>
              <p className="text-sm font-bold text-violet-300">Step 3 — Masi Salary</p>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">Masi gets</p>
                <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>From balance after refunds</p>
              </div>
              <p className="text-base font-bold text-violet-400 tabular-nums">− ₹{data.masiSalary.toFixed(2)}</p>
            </div>
          </div>

          {/* Final Extra Balance */}
          <div className="rounded-2xl px-4 py-4 flex items-center justify-between"
            style={{
              background: data.extraBalance >= 0 ? 'rgba(34,197,94,0.10)' : 'rgba(248,113,113,0.10)',
              border: `1px solid ${data.extraBalance >= 0 ? 'rgba(34,197,94,0.25)' : 'rgba(248,113,113,0.25)'}`,
              boxShadow: `0 4px 20px ${data.extraBalance >= 0 ? 'rgba(34,197,94,0.08)' : 'rgba(248,113,113,0.08)'}`,
            }}>
            <div>
              <p className="text-base font-bold text-white">
                {data.extraBalance >= 0 ? '✅ Extra Balance Remaining' : '⚠️ Deficit'}
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {data.extraBalance >= 0 ? 'Carry forward to next month' : 'Shortfall after all payments'}
              </p>
            </div>
            <p className="text-xl font-bold tabular-nums" style={{ color: data.extraBalance >= 0 ? '#4ade80' : '#f87171' }}>
              ₹{Math.abs(data.extraBalance).toFixed(2)}
            </p>
          </div>

          {/* Due members info */}
          {data.dueMembers?.length > 0 && (
            <MemberList
              title="Members with Due Amount"
              members={data.dueMembers}
              color="#f87171"
              bg="rgba(248,113,113,0.06)"
              border="rgba(248,113,113,0.18)"
              emoji="⚠️"
            />
          )}
        </>
      )}
    </div>
  );
}
