import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Unlock, ChevronDown, Calendar, Sparkles, Activity, UtensilsCrossed, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import api from '../../api';
import DashboardShared from '../../components/DashboardShared';
import PageLoader from '../../components/PageLoader';
import BirthdayBanner from '../../components/BirthdayBanner';
import GlassClear from '../../components/GlassClear';
import { getCache, setCache, clearCache } from '../../utils/cache';
import toast from 'react-hot-toast';

const MONTHS      = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function buildMonthRange() {
  const now = new Date();
  const cur = { m: now.getMonth() + 1, y: now.getFullYear() };
  const list = [];
  for (let i = 12; i >= 1; i--) {
    let m = cur.m - i, y = cur.y;
    while (m <= 0) { m += 12; y--; }
    list.push({ month: m, year: y });
  }
  list.push({ month: cur.m, year: cur.y });
  for (let i = 1; i <= 2; i++) {
    let m = cur.m + i, y = cur.y;
    while (m > 12) { m -= 12; y++; }
    list.push({ month: m, year: y });
  }
  return list.reverse();
}
// Compute once — only changes at midnight (handled by state reset)
const MONTH_RANGE = buildMonthRange();

const glass = {
  background: 'rgba(255,255,255,0.08)',
  backdropFilter: 'blur(24px) saturate(1.5) brightness(1.08)',
  WebkitBackdropFilter: 'blur(24px) saturate(1.5) brightness(1.08)',
  border: '1px solid rgba(255,255,255,0.22)',
  boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -1px 1px rgba(255,255,255,0.12), inset 0 0 18px rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.45)',
};

const tooltipStyle = {
  background: 'rgba(8,14,28,0.97)',
  border: '1px solid rgba(20,184,166,0.20)',
  borderRadius: '12px',
  color: '#fff',
};

function getNow() { const d = new Date(); return { m: d.getMonth() + 1, y: d.getFullYear() }; }

export default function AdminDashboard() {
  const [cur, setCur] = useState(getNow);
  const curMonth = cur.m;
  const curYear  = cur.y;

  const [data,          setData]          = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(() => getNow().m);
  const [selectedYear,  setSelectedYear]  = useState(() => getNow().y);
  const [monthData,     setMonthData]     = useState(null);
  const [allSummaries,  setAllSummaries]  = useState([]);
  const [dropdownOpen,  setDropdownOpen]  = useState(false);
  const [members,       setMembers]       = useState([]);
  const [meals,         setMeals]         = useState([]);
  const [advancePaid,   setAdvancePaid]   = useState(null);
  const [treatDue,      setTreatDue]      = useState(false);
  const dropRef  = useRef(null);
  const navigate = useNavigate();
  const [deletingAssignment, setDeletingAssignment] = useState(null);

  const handleDeleteAssignment = async (e, mgr) => {
    e.stopPropagation();
    if (!mgr) return;
    if (!window.confirm(`Remove ${rn(mgr.managerId?.name || '')} as manager?`)) return;
    setDeletingAssignment(mgr._id);
    try {
      await api.delete(`/admin/assignments/${mgr._id}`);
      toast.success('Manager assignment removed');
      clearCache();
      const r = await api.get('/admin/dashboard');
      setData(r.data);
      setCache('adm-dashboard', r.data);
    } catch { toast.error('Failed to remove assignment'); }
    finally { setDeletingAssignment(null); }
  };

  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Auto-advance month at midnight
  useEffect(() => {
    const msUntilMidnight = () => {
      const n = new Date();
      return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n;
    };
    const schedule = () => {
      const t = setTimeout(() => {
        const next = getNow();
        setSelectedMonth(prev => (prev === curMonth && selectedYear === curYear) ? next.m : prev);
        setSelectedYear(prev => (prev === curYear) ? next.y : prev);
        setCur(next);
        clearCache();
      }, msUntilMidnight() + 500);
      return t;
    };
    const t = schedule();
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cd = getCache('adm-dashboard');
    if (cd) { setData(cd); } else {
      api.get('/admin/dashboard').then(r => { setData(r.data); setCache('adm-dashboard', r.data); });
    }
    api.get('/member/dashboard').then(r => setAdvancePaid(r.data.advance ?? null)).catch(() => {});
    api.get('/member/my-treat-status').then(r => setTreatDue(r.data.bdayTreatDue)).catch(() => {});
    const cs = getCache('summaries');
    if (cs) { setAllSummaries(cs); } else {
      api.get('/summary/list').then(r => { setAllSummaries(r.data); setCache('summaries', r.data); }).catch(() => {});
    }
    const cm = getCache('adm-members');
    if (cm) { setMembers(cm); } else {
      api.get('/admin/members').then(r => { const d = r.data.filter(m => m.isActive); setMembers(d); setCache('adm-members', d); }).catch(() => {});
    }
  }, []);

  const loadMeals = useCallback(() => {
    const mk = `meals-${selectedMonth}-${selectedYear}`;
    const cm = getCache(mk);
    if (cm) { setMeals(cm); return; }
    api.get(`/meals/${selectedMonth}/${selectedYear}`).then(r => { setMeals(r.data); setCache(mk, r.data); }).catch(() => setMeals([]));
  }, [selectedMonth, selectedYear]);

  useEffect(() => { loadMeals(); }, [loadMeals]);

  const isCurrentMonth = selectedMonth === curMonth && selectedYear === curYear;

  useEffect(() => {
    if (isCurrentMonth) { setMonthData(null); return; }
    const dk = `adm-monthdata-${selectedMonth}-${selectedYear}`;
    const cd = getCache(dk);
    if (cd) { setMonthData(cd); return; }
    api.get(`/admin/month-data/${selectedMonth}/${selectedYear}`)
      .then(r => { setMonthData(r.data); setCache(dk, r.data); }).catch(() => setMonthData(null));
  }, [selectedMonth, selectedYear, isCurrentMonth]);

  if (!data) return <PageLoader />;

  const { totalMembers, currentSummary, currentManager, allAssignments, totalCollected, individualCosts } = data;

  const activeSummary         = isCurrentMonth ? currentSummary    : monthData?.summary;
  const activeTotalCollected  = isCurrentMonth ? totalCollected     : (monthData?.totalCollected ?? 0);
  const activeIndividualCosts = isCurrentMonth ? individualCosts    : (monthData?.individualCosts ?? []);

  const summaryMap = {};
  allSummaries.forEach(s => { summaryMap[`${s.year}-${s.month}`] = s; });
  const monthOptions = MONTH_RANGE.map(({ month, year }) => {
    const s = summaryMap[`${year}-${month}`];
    return { month, year, isClosed: s?.isClosed ?? false, isCurrent: month === curMonth && year === curYear, hasData: !!s };
  });

  const selectedLabel = `${MONTHS_FULL[selectedMonth - 1]} ${selectedYear}`;

  const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };
  const memberMealCounts = members.map(m => {
    const mm = meals.filter(ml => {
      const mid = ml.memberId?._id || ml.memberId;
      return mid?.toString() === m._id?.toString() && !ml.isOff;
    });
    const lunch  = mm.filter(ml => ml.lunch).length;
    const dinner = mm.filter(ml => ml.dinner).length;
    return { name: rn(m.name).split(' ')[0], lunch, dinner, meals: lunch + dinner };
  });

  const chartData = [...allSummaries].reverse().map(s => ({
    name: `${MONTHS[s.month - 1]} '${String(s.year).slice(2)}`,
    expense: s.grandTotal,
    rate: s.mealRate,
  }));

  const groceryTotal = activeSummary?.groceryTotal || 0;
  const otherPaid    = activeSummary?.otherPaidTotal || activeSummary?.otherTotal || 0;
  const otherDue     = activeSummary?.otherDueTotal  || 0;
  const pieData = [
    { name: 'Grocery',    value: groceryTotal, color: '#14b8a6' },
    { name: 'Other Paid', value: otherPaid,    color: '#f97316' },
    { name: 'Other Due',  value: otherDue,     color: '#f43f5e' },
  ].filter(p => p.value > 0);

  return (
    <div className="space-y-4 max-w-3xl pb-6" style={{ position: 'relative', zIndex: 1, minHeight: '100vh', margin: '-1rem', padding: '1rem' }}>
      {/* Admin dashboard background image */}
      <div aria-hidden="true" style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: `url('https://i.pinimg.com/736x/32/f3/26/32f32670296c26f915e7a6864ed4286b.jpg')`,
        backgroundSize: 'cover', backgroundPosition: 'center',
        filter: 'brightness(0.22) saturate(0.8)',
      }} />
      <div aria-hidden="true" style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.55) 100%)',
      }} />
      {/* ── Birthday Banner ── */}
      <BirthdayBanner />

      {/* ── Treat Due Banner ── */}
      {treatDue && (
        <div className="relative rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            border: '1px solid rgba(255,255,255,0.28)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.35)',
          }}>
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)' }} />
          <div className="absolute top-0 left-0 right-0 h-1/2 pointer-events-none"
            style={{ background: 'linear-gradient(180deg,rgba(255,255,255,0.10) 0%,transparent 100%)' }} />
          <div className="relative flex items-center gap-3 px-4 py-3.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(239,68,68,0.22)', border: '1px solid rgba(239,68,68,0.38)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12v10H4V12"/><path d="M22 7H2v5h20V7z"/>
                <path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/>
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <p className="font-bold text-sm text-white">Birthday Treat Due</p>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide flex-shrink-0"
                  style={{ background: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.88)', border: '1px solid rgba(255,255,255,0.28)' }}>Pending</span>
              </div>
              <p className="text-[12px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.70)' }}>
                Admin has marked your birthday treat as pending. Please arrange a treat for the mess members.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Background Orbs ── removed — replaced by fixed bg image */}

      {/* ── Header ── */}
      <div className="relative" ref={dropRef}>
        <div className="flex items-start justify-between gap-3 rounded-2xl p-3 px-4" style={glass}>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles size={15} style={{ color: '#2dd4bf' }} className="flex-shrink-0" />
              <h1 style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(1.3rem,5vw,1.8rem)', fontWeight: 700,
                background: 'linear-gradient(135deg,#ffffff 0%,#99f6e4 40%,#2dd4bf 75%,#0d9488 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                lineHeight: 1.2,
              }}>Admin Dashboard</h1>
            </div>
            <p className="text-slate-500 text-[10px] mt-0.5 pl-5">Viewing · <span style={{ color: '#5eead4' }}>{selectedLabel}</span></p>
          </div>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-2 text-xs font-semibold text-white flex-shrink-0"
            style={{
              background: 'rgba(20,184,166,0.12)',
              border: '1px solid rgba(20,184,166,0.30)',
              borderRadius: '12px', padding: '8px 10px',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <Calendar size={13} style={{ color: '#2dd4bf' }} />
            <span>{selectedLabel}</span>
            <ChevronDown size={12} className={`text-slate-400 ml-1 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-2 z-[9999] rounded-2xl overflow-hidden" style={{
            minWidth: '220px',
            background: 'rgba(6,10,22,0.98)',
            backdropFilter: 'blur(48px)', WebkitBackdropFilter: 'blur(48px)',
            border: '1px solid rgba(20,184,166,0.25)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.85)',
          }}>
            <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(20,184,166,0.08)' }}>
              <Calendar size={12} style={{ color: '#2dd4bf' }} />
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#2dd4bf' }}>Select Month</p>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: '260px', scrollbarWidth: 'thin' }}>
              {monthOptions.map(o => {
                const isSel = o.month === selectedMonth && o.year === selectedYear;
                return (
                  <button
                    key={`${o.month}-${o.year}`}
                    onClick={() => { setSelectedMonth(o.month); setSelectedYear(o.year); setDropdownOpen(false); }}
                    className="w-full text-left flex items-center justify-between"
                    style={{
                      padding: '10px 14px',
                      background: isSel ? 'rgba(20,184,166,0.12)' : 'transparent',
                      borderLeft: isSel ? '2px solid #14b8a6' : '2px solid transparent',
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: o.hasData ? (o.isClosed ? '#f87171' : '#34d399') : '#334155' }} />
                      <span className="text-sm font-medium" style={{ color: isSel ? '#2dd4bf' : '#cbd5e1' }}>
                        {MONTHS_FULL[o.month - 1].slice(0,3)} {o.year}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                      {o.isCurrent && <span style={{ fontSize: '9px', background: 'rgba(20,184,166,0.22)', color: '#2dd4bf', border: '1px solid rgba(20,184,166,0.40)', padding: '2px 6px', borderRadius: '999px', fontWeight: 700 }}>LIVE</span>}
                      {o.hasData && (o.isClosed
                        ? <span style={{ fontSize: '9px', background: 'rgba(248,113,113,0.12)', color: '#fca5a5', border: '1px solid rgba(248,113,113,0.25)', padding: '2px 6px', borderRadius: '999px' }}>Closed</span>
                        : <span style={{ fontSize: '9px', background: 'rgba(52,211,153,0.12)', color: '#86efac', border: '1px solid rgba(52,211,153,0.25)', padding: '2px 6px', borderRadius: '999px' }}>Open</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-4 px-4 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.15)' }}>
              {[['#34d399','Open'],['#f87171','Closed'],['#334155','No data']].map(([c,l]) => (
                <span key={l} className="flex items-center gap-1.5 text-[9px] text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c }} />{l}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Members', value: totalMembers,                                         emoji: '👥' },
          { label: 'Meal Rate',     value: `₹${activeSummary?.mealRate?.toFixed(2) || '0.00'}`, emoji: '📊' },
          { label: 'Manager',       value: rn(currentManager?.managerId?.name || 'None'),        emoji: '👑' },
        ].map(({ label, value, emoji }) => (
          <GlassClear key={label}>
            <div className="px-3 pt-3 pb-2.5">
              <div className="text-xl mb-1.5 leading-none">{emoji}</div>
              <p className="text-sm font-bold text-white leading-tight tabular-nums truncate">{value}</p>
              <p className="text-[10px] mt-1 leading-tight" style={{ color: 'rgba(255,255,255,0.50)' }}>{label}</p>
            </div>
          </GlassClear>
        ))}
      </div>

      {/* ── Shared Dashboard ── */}
      <DashboardShared
        summary={activeSummary}
        totalCollected={activeTotalCollected}
        mealRate={activeSummary?.mealRate}
        totalAllMeals={activeSummary?.totalMeals}
        individualCosts={activeIndividualCosts}
        canEditGas={isCurrentMonth}
        role="admin"
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        advancePaid={isCurrentMonth ? advancePaid : null}
      />

      {/* ── Member Meal Bar Chart ── */}
      {memberMealCounts.some(m => m.meals > 0) && (
        <div className="rounded-2xl overflow-hidden" style={glass}>
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(45,212,191,0.15)', border: '1px solid rgba(45,212,191,0.25)' }}>
                <UtensilsCrossed size={13} style={{ color: '#2dd4bf' }} />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Member Meal Count</p>
                <p className="text-slate-500 text-[10px]">{selectedLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {[['#2dd4bf','Lunch'],['#34d399','Dinner']].map(([c,l]) => (
                <span key={l} className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: c }}>
                  <span className="w-2 h-2 rounded-sm inline-block" style={{ background: c }} />{l}
                </span>
              ))}
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg" style={{ background: 'rgba(45,212,191,0.08)', border: '1px solid rgba(45,212,191,0.18)', color: '#2dd4bf' }}>
                {memberMealCounts.reduce((s,m)=>s+m.meals,0)} meals
              </span>
            </div>
          </div>
          <div className="px-2 pb-3" style={{ overflowX: 'auto', overflowY: 'hidden' }}>
            <div style={{ minWidth: Math.max(memberMealCounts.length * 72, 300) + 'px', height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={memberMealCounts} margin={{ top: 24, right: 16, left: -8, bottom: 52 }} barCategoryGap="30%" barGap={3}>
                  <defs>
                    <linearGradient id="adm-lunch" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"  stopColor="#2dd4bf" stopOpacity={1} />
                      <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0.5} />
                    </linearGradient>
                    <linearGradient id="adm-dinner" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"  stopColor="#34d399" stopOpacity={1} />
                      <stop offset="100%" stopColor="#34d399" stopOpacity={0.5} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.06)' }} tickLine={false}
                    interval={0} angle={-38} textAnchor="end" height={56} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false}
                    allowDecimals={false} width={26} tickFormatter={v => v === 0 ? '' : v} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(8,14,28,0.96)', border: '1px solid rgba(45,212,191,0.30)', borderRadius: '12px', color: '#fff', fontSize: '12px', padding: '8px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}
                    cursor={{ fill: 'rgba(255,255,255,0.04)', radius: 6 }}
                    formatter={(v, name) => [
                      <span style={{ color: name === 'lunch' ? '#2dd4bf' : '#34d399', fontWeight: 700 }}>{v} meals</span>,
                      name === 'lunch' ? '☀️ Lunch' : '🌙 Dinner'
                    ]}
                  />
                  <Bar dataKey="lunch"  name="lunch"  radius={[6,6,2,2]} maxBarSize={28} fill="url(#adm-lunch)"
                    label={{ position: 'top', fill: '#99f6e4', fontSize: 10, fontWeight: 700, formatter: v => v > 0 ? v : '' }} />
                  <Bar dataKey="dinner" name="dinner" radius={[6,6,2,2]} maxBarSize={28} fill="url(#adm-dinner)"
                    label={{ position: 'top', fill: '#6ee7b7', fontSize: 10, fontWeight: 700, formatter: v => v > 0 ? v : '' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl p-4" style={glass}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <Activity size={14} style={{ color: '#2dd4bf' }} /> Expense Trend
              </h3>
              <p className="text-slate-500 text-[10px] mt-0.5">All months overview</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#14b8a6', boxShadow: '0 0 6px #14b8a6' }} />Expense</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: '#f97316', boxShadow: '0 0 6px #f97316' }} />Rate</span>
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"  stopColor="#14b8a6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"  stopColor="#f97316" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} axisLine={false} tickLine={false} width={50}
                  tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v} />
                <Tooltip
                  contentStyle={{ background: 'rgba(6,10,22,0.97)', border: '1px solid rgba(20,184,166,0.25)', borderRadius: '14px', color: '#fff', fontSize: '12px', padding: '10px 14px', boxShadow: '0 12px 32px rgba(0,0,0,0.6)' }}
                  cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1, strokeDasharray: '4 4' }}
                  labelStyle={{ color: '#94a3b8', fontSize: 11, marginBottom: 4 }}
                  formatter={(v, name) => [`₹${v.toFixed(2)}`, name]}
                />
                <Area type="monotone" dataKey="expense" stroke="#14b8a6" strokeWidth={3}
                  fill="url(#gExpense)"
                  dot={{ fill: '#14b8a6', r: 4, strokeWidth: 2, stroke: 'rgba(20,184,166,0.35)' }}
                  activeDot={{ r: 6, fill: '#14b8a6', stroke: 'rgba(20,184,166,0.5)', strokeWidth: 3 }}
                  name="Total Expense" />
                <Area type="monotone" dataKey="rate" stroke="#f97316" strokeWidth={3}
                  fill="url(#gRate)"
                  dot={{ fill: '#f97316', r: 4, strokeWidth: 2, stroke: 'rgba(249,115,22,0.35)' }}
                  activeDot={{ r: 6, fill: '#f97316', stroke: 'rgba(249,115,22,0.5)', strokeWidth: 3 }}
                  name="Meal Rate" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex flex-col items-center justify-center gap-2 text-slate-600 text-sm">
              <Activity size={28} className="text-slate-700" />
              No expense data yet
            </div>
          )}
        </div>

        <div className="rounded-2xl p-4" style={glass}>
          <h3 className="font-semibold text-white text-sm mb-0.5">{MONTHS[selectedMonth - 1]} Breakdown</h3>
          <p className="text-slate-500 text-xs mb-3">Grocery · Other Paid · Other Due</p>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={175}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={4} dataKey="value" strokeWidth={0}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={v => `₹${Number(v).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5 mt-3">
                {pieData.map(({ name, value, color }) => {
                  const total = pieData.reduce((s, p) => s + p.value, 0);
                  const pct   = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                  return (
                    <div key={name}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                          {name}
                        </span>
                        <span className="text-xs font-bold text-white">₹{value.toFixed(0)} <span className="text-slate-500 font-normal">({pct}%)</span></span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: 'width 0.7s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="h-[210px] flex items-center justify-center text-slate-600 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* ── All Months Cards ── */}
      <div className="rounded-2xl overflow-hidden" style={glass}>
        <div className="px-4 pt-4 pb-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div>
            <h3 className="font-semibold text-white text-sm">All Months</h3>
            <p className="text-slate-500 text-[11px] mt-0.5">{allSummaries.length} months recorded</p>
          </div>
          <button onClick={() => navigate('/admin/assignments')} className="btn-primary text-xs px-3 py-1.5">Assign Manager</button>
        </div>
        {allSummaries.length === 0 ? (
          <p className="py-10 text-center text-slate-600 text-sm">No months recorded yet</p>
        ) : (
          <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {allSummaries.map(s => {
              const mgr   = allAssignments.find(a => a.month === s.month && a.year === s.year);
              const isSel = s.month === selectedMonth && s.year === selectedYear;
              return (
                <div
                  key={s._id}
                  onClick={() => { setSelectedMonth(s.month); setSelectedYear(s.year); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="rounded-xl p-3 cursor-pointer"
                  style={{
                    background: isSel ? 'rgba(20,184,166,0.12)' : 'rgba(255,255,255,0.03)',
                    border: isSel ? '1px solid rgba(20,184,166,0.35)' : '1px solid rgba(255,255,255,0.07)',
                    boxShadow: isSel ? '0 0 0 1px rgba(20,184,166,0.15)' : 'none',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  {/* Top row: month + status badge + delete */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      {isSel && <span className="w-1.5 h-1.5 rounded-full animate-pulse flex-shrink-0" style={{ background: '#2dd4bf' }} />}
                      <span className="text-sm font-bold" style={{ color: isSel ? '#2dd4bf' : '#e2e8f0' }}>
                        {MONTHS_FULL[s.month - 1].slice(0,3)} {s.year}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {s.isClosed
                        ? <span className="badge-closed inline-flex items-center gap-1 text-[10px]"><Lock size={8} />Closed</span>
                        : <span className="badge-open  inline-flex items-center gap-1 text-[10px]"><Unlock size={8} />Open</span>
                      }
                      {mgr && (
                        <button
                          onClick={e => handleDeleteAssignment(e, mgr)}
                          disabled={deletingAssignment === mgr._id}
                          className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 active:scale-90"
                          style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', WebkitTapHighlightColor: 'transparent' }}
                        >
                          {deletingAssignment === mgr._id
                            ? <span className="w-2.5 h-2.5 rounded-full border border-red-400/40 border-t-red-400 animate-spin" />
                            : <Trash2 size={10} className="text-red-400" />}
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Stats row */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-500 mb-0.5">Expense</p>
                      <p className="text-sm font-bold text-white tabular-nums">₹{s.grandTotal.toFixed(0)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500 mb-0.5">Rate</p>
                      <p className="text-sm font-bold tabular-nums" style={{ color: '#fbbf24' }}>₹{s.mealRate.toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 mb-0.5">Manager</p>
                      <p className="text-[11px] font-semibold text-slate-300 truncate max-w-[80px]">{mgr ? rn(mgr.managerId?.name || '') : '—'}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
