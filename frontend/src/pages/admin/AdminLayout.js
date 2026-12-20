import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, FileText, Trash2, LogOut,
  HandCoins, CalendarDays, Receipt, Cake, ShoppingCart, UserCheck, History, Calculator,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useMarketDutyNotifier from '../../hooks/useMarketDutyNotifier';
import NotificationBell from '../../components/NotificationBell';
import MobileHeader from '../../components/MobileHeader';
import BottomNav from '../../components/BottomNav';
import useNavBadges from '../../hooks/useNavBadges';
import BirthdayBanner from '../../components/BirthdayBanner';
import { GlassClearFilter } from '../../components/GlassClear';

const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };

const links = [
  { to:'/admin',                  icon:LayoutDashboard, label:'Dashboard',        end:true },
  { to:'/admin/months',           icon:CalendarDays,    label:'Month Control' },
  { to:'/admin/members',          icon:Users,           label:'Members' },
  { to:'/admin/assignments',      icon:Calendar,        label:'Assignments' },
  { to:'/admin/expenses-history', icon:Receipt,         label:'Expenses History' },
  { to:'/admin/reports',          icon:FileText,        label:'Reports' },
  { to:'/admin/masi-salary',      icon:HandCoins,       label:'Masi Salary' },
  { to:'/admin/birthdays',        icon:Cake,            label:'Birthdays' },
  { to:'/admin/market-duty',      icon:ShoppingCart,    label:'Market Duty' },
  { to:'/admin/guest-members',    icon:UserCheck,       label:'Guest Members' },
  { to:'/admin/settlement',       icon:Calculator,      label:'Settlement' },
  { to:'/admin/login-history',    icon:History,         label:'Login History' },
  { to:'/admin/purge',            icon:Trash2,          label:'Purge Data', danger:true },
];

export default function AdminLayout() {
  const [scrolled, setScrolled] = useState(false);
  const mainRef = useRef(null);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const badges = useNavBadges();
  const handleLogout = async () => { await logout(); navigate('/login'); };
  useMarketDutyNotifier();

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const h = () => setScrolled(el.scrollTop > 10);
    el.addEventListener('scroll', h, { passive: true });
    return () => el.removeEventListener('scroll', h);
  }, []);

  const location = useLocation();
  const isDashboard = location.pathname === '/admin' || location.pathname === '/admin/';
  const initial = rn(user?.name)?.[0]?.toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'#000' }}>
      {/* Ambient */}
      <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'-15%', left:'10%', width:'50vw', height:'50vw', maxWidth:600, maxHeight:600, background:'radial-gradient(circle, rgba(16,185,129,0.07) 0%, transparent 65%)', borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-10%', right:'5%', width:'40vw', height:'40vw', maxWidth:480, maxHeight:480, background:'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 65%)', borderRadius:'50%' }} />
      </div>

      {/* ── Desktop sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 relative z-10 flex-shrink-0"
        style={{ background:'rgba(8,13,28,0.98)', borderRight:'1px solid rgba(255,255,255,0.08)', boxShadow:'4px 0 40px rgba(0,0,0,0.5)' }}>
        <div className="flex flex-col h-full">

          <div className="p-5" style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3">
              <div style={{ position:'relative', flexShrink:0 }}>
                <div style={{ position:'absolute', inset:-4, borderRadius:'50%', background:'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)', filter:'blur(6px)' }} />
                <img src="/messy-logo.png" alt="logo" style={{ width:52, height:52, objectFit:'contain', position:'relative', filter:'drop-shadow(0 0 10px rgba(16,185,129,0.65))' }} />
              </div>
              <div>
                <p style={{ fontFamily:"'Dancing Script', cursive", fontSize:'1.4rem', fontWeight:700, lineHeight:1.15,
                  background:'linear-gradient(135deg,#ffffff 0%,#d1fae5 30%,#6ee7b7 60%,#2dd4bf 100%)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                  The Messy Kitchen
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:2 }}>
                  <span className="badge-admin">Admin</span>
                  <span style={{ fontSize:10, color:'rgba(148,163,184,0.45)', letterSpacing:0.5 }}>Control Panel</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
            {links.map(({ to, icon:Icon, label, end, danger }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                    isActive
                      ? (danger ? 'text-red-400' : 'text-emerald-400')
                      : (danger ? 'text-red-500/70 hover:text-red-400' : 'text-slate-400 hover:text-white')
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background: danger
                    ? 'linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(220,38,38,0.06) 100%)'
                    : 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.08) 100%)',
                  border:`1px solid ${danger ? 'rgba(239,68,68,0.25)' : 'rgba(16,185,129,0.25)'}`,
                  boxShadow:`0 4px 16px ${danger ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)'}`,
                } : { border:'1px solid transparent' }}
              >
                <Icon size={17} />{label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4" style={{ borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-red-400 font-bold text-sm flex-shrink-0"
                style={{ background:'rgba(239,68,68,0.15)', border:'1.5px solid rgba(239,68,68,0.3)', boxShadow:'0 0 12px rgba(239,68,68,0.12)' }}>
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{rn(user?.name)}</p>
                <p className="text-xs truncate" style={{ color:'#4a5a7a' }}>{user?.email}</p>
              </div>
              <NotificationBell accentColor="#2dd4bf" />
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all"
              style={{ color:'#f87171', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.18)' }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.18)'; e.currentTarget.style.borderColor='rgba(239,68,68,0.35)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(239,68,68,0.08)'; e.currentTarget.style.borderColor='rgba(239,68,68,0.18)'; }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        <MobileHeader
          dashPath="/admin"
          accentColor="#2dd4bf"
          roleBadgeClass="badge-admin"
          roleLabel="Admin"
          scrolled={scrolled}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto" style={{ background:'transparent' }}>
          <GlassClearFilter />
          {/* Background image for all non-dashboard admin pages */}
          {!isDashboard && (
            <>
              <div aria-hidden="true" style={{
                position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
                backgroundImage: `url('https://i.pinimg.com/736x/be/e3/f0/bee3f03a3ca7d95b73b67b78894408b2.jpg')`,
                backgroundSize: 'cover', backgroundPosition: 'center',
                filter: 'brightness(0.18) saturate(0.7)',
              }} />
              <div aria-hidden="true" style={{
                position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
                background: 'linear-gradient(180deg,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0.2) 50%,rgba(0,0,0,0.6) 100%)',
              }} />
            </>
          )}
          <div className="p-4 lg:p-6 relative" style={{ paddingBottom:'calc(84px + env(safe-area-inset-bottom, 0px))', zIndex: 1 }}>
            <BirthdayBanner />
            <Outlet />
          </div>
        </main>

        <BottomNav
          mainTabs={[
            { to:'/admin',          icon:LayoutDashboard, label:'Home',    end:true },
            { to:'/admin/members',  icon:Users,           label:'Members', badge:badges.notice },
            { to:'/admin/months',   icon:CalendarDays,    label:'Months' },
            { to:'/admin/reports',  icon:FileText,        label:'Reports', badge:badges.bill },
          ]}
          moreTabs={[
            { to:'/admin/assignments',      icon:Calendar,   label:'Assign' },
            { to:'/admin/expenses-history', icon:Receipt,    label:'Expenses' },
            { to:'/admin/masi-salary',      icon:HandCoins,  label:'Masi' },
            { to:'/admin/birthdays',        icon:Cake,       label:'Birthdays' },
            { to:'/admin/market-duty',      icon:ShoppingCart, label:'Market' },
            { to:'/admin/guest-members',    icon:UserCheck,  label:'Guests' },
            { to:'/admin/settlement',       icon:Calculator, label:'Settle' },
            { to:'/admin/login-history',    icon:History,    label:'Logins' },
            { to:'/admin/purge',            icon:Trash2,     label:'Purge' },
          ]}
        />
      </div>
    </div>
  );
}
