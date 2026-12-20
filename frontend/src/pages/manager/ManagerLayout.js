import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, UtensilsCrossed, ShoppingCart, CreditCard, FileText,
  LogOut, Receipt, Bike, Users, Calculator,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useMarketDutyNotifier from '../../hooks/useMarketDutyNotifier';
import NotificationBell from '../../components/NotificationBell';
import MobileHeader from '../../components/MobileHeader';
import BottomNav from '../../components/BottomNav';
import useNavBadges from '../../hooks/useNavBadges';
import { GlassClearFilter } from '../../components/GlassClear';

const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };

const links = [
  { to: '/manager',             icon: LayoutDashboard, label: 'Dashboard',     end: true },
  { to: '/manager/meals',       icon: UtensilsCrossed, label: 'Meals' },
  { to: '/manager/expenses',    icon: ShoppingCart,    label: 'Expenses' },
  { to: '/manager/charges',     icon: Receipt,         label: 'Other Charges' },
  { to: '/manager/payments',    icon: CreditCard,      label: 'Payments' },
  { to: '/manager/bills',       icon: FileText,        label: 'Bills' },
  { to: '/manager/market-duty', icon: Bike,            label: 'Market Duty' },
  { to: '/manager/guests',      icon: Users,           label: 'Guest Members' },
  { to: '/manager/settlement',  icon: Calculator,      label: 'Settlement' },
];

export default function ManagerLayout() {
  const [scrolled, setScrolled] = useState(false);
  const mainRef = useRef(null);
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const isDashboard = location.pathname === '/manager';
  const bgImg = isDashboard
    ? 'https://i.pinimg.com/736x/5c/81/c6/5c81c6e3b20c9eff49e620d374219aa7.jpg'
    : 'https://i.pinimg.com/736x/cb/bf/d3/cbbfd39dadfd8b995093957b46104141.jpg';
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

  const initial = rn(user?.name)?.[0]?.toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#000' }}>
      {/* Background image */}
      <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none',
        backgroundImage:`url(${bgImg})`, backgroundSize:'cover', backgroundPosition:'center',
        filter:'brightness(0.18)', transition:'background-image 0.4s' }} />
      <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none',
        background:'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.55) 100%)' }} />

      {/* Ambient blobs */}
      <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', top:'-10%', right:'5%', width:'45vw', height:'45vw', maxWidth:500, maxHeight:500, background:'radial-gradient(circle, rgba(251,191,36,0.05) 0%, transparent 65%)', borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-10%', left:'5%', width:'40vw', height:'40vw', maxWidth:450, maxHeight:450, background:'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 65%)', borderRadius:'50%' }} />
      </div>

      {/* ── Desktop sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 relative z-10 flex-shrink-0"
        style={{ background:'rgba(8,13,28,0.98)', borderRight:'1px solid rgba(255,255,255,0.08)', boxShadow:'4px 0 40px rgba(0,0,0,0.5)' }}>
        <div className="flex flex-col h-full">

          {/* Sidebar header */}
          <div className="p-5" style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3">
              {/* logo with glow ring */}
              <div style={{ position:'relative', flexShrink:0 }}>
                <div style={{ position:'absolute', inset:-4, borderRadius:'50%', background:'radial-gradient(circle, rgba(251,191,36,0.25) 0%, transparent 70%)', filter:'blur(6px)' }} />
                <img src="/messy-logo.png" alt="logo" style={{ width:52, height:52, objectFit:'contain', position:'relative', filter:'drop-shadow(0 0 10px rgba(251,191,36,0.6))' }} />
              </div>
              <div>
                <p style={{ fontFamily:"'Dancing Script', cursive", fontSize:'1.4rem', fontWeight:700, lineHeight:1.15,
                  background:'linear-gradient(135deg,#ffffff 0%,#fef3c7 30%,#fbbf24 60%,#f59e0b 100%)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                  The Messy Kitchen
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:2 }}>
                  <span className="badge-manager">Manager</span>
                  <span style={{ fontSize:10, color:'rgba(148,163,184,0.45)', letterSpacing:0.5 }}>Mess Portal</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
            {links.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                    isActive ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background:'linear-gradient(135deg, rgba(251,191,36,0.15) 0%, rgba(245,158,11,0.07) 100%)',
                  border:'1px solid rgba(251,191,36,0.22)', boxShadow:'0 4px 16px rgba(251,191,36,0.07)',
                } : { border:'1px solid transparent' }}
              >
                <Icon size={17} />{label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4" style={{ borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="w-9 h-9 rounded-full flex-shrink-0 overflow-hidden"
                style={{ border:'1.5px solid rgba(251,191,36,0.3)', boxShadow:'0 0 12px rgba(251,191,36,0.15)' }}>
                <img src="https://i.pinimg.com/736x/db/56/4c/db564cf540741e6969c37758c306e1c0.jpg" alt="profile"
                  style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{rn(user?.name)}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <NotificationBell accentColor="#fbbf24" />
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all"
              style={{ color:'#f87171', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.18)' }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.18)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(239,68,68,0.08)'; }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">

        <MobileHeader
          dashPath="/manager"
          accentColor="#fbbf24"
          roleBadgeClass="badge-manager"
          roleLabel="Manager"
          scrolled={scrolled}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto" style={{ background:'transparent' }}>
          <GlassClearFilter />
          <div className="p-4 lg:p-6" style={{ paddingBottom:'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
            <Outlet />
          </div>
        </main>

        <BottomNav
          mainTabs={[
            { to:'/manager',          icon:LayoutDashboard, label:'Home',     end:true },
            { to:'/manager/meals',    icon:UtensilsCrossed, label:'Meals',    badge:badges.meal },
            { to:'/manager/expenses', icon:ShoppingCart,    label:'Expenses', badge:badges.expense },
            { to:'/manager/payments', icon:CreditCard,      label:'Payments', badge:badges.payment },
          ]}
          moreTabs={[
            { to:'/manager/bills',       icon:FileText,   label:'Bills',   badge:badges.bill },
            { to:'/manager/charges',     icon:Receipt,    label:'Charges' },
            { to:'/manager/market-duty', icon:Bike,       label:'Market' },
            { to:'/manager/guests',      icon:Users,      label:'Guests' },
            { to:'/manager/settlement',  icon:Calculator, label:'Settle' },
          ]}
        />
      </div>
    </div>
  );
}
