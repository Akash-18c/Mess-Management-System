import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, History, LogOut, Receipt, UtensilsCrossed, Calculator } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import NotificationBell from '../../components/NotificationBell';
import BirthdayBanner from '../../components/BirthdayBanner';
import BottomNav from '../../components/BottomNav';
import useNavBadges from '../../hooks/useNavBadges';
import api from '../../api';

const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };

const baseLinks = [
  { to:'/member',                  icon:LayoutDashboard, label:'Dashboard',        end:true },
  { to:'/member/meals',            icon:UtensilsCrossed, label:'Meals' },
  { to:'/member/history',          icon:History,         label:'History' },
  { to:'/member/expenses-history', icon:Receipt,         label:'Expenses History' },
];

export default function MemberLayout() {
  const [scrolled, setScrolled] = useState(false);
  const [hasSettlement, setHasSettlement] = useState(false);
  const badges = useNavBadges();
  const mainRef = useRef(null);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = async () => { await logout(); navigate('/login'); };

  useEffect(() => {
    if (!user?.id) return;
    api.get('/member/settlement-months')
      .then(r => setHasSettlement((r.data.months || []).length > 0))
      .catch(() => {});
  }, [user?.id]);

  const links = hasSettlement
    ? [...baseLinks, { to:'/member/settlement', icon:Calculator, label:'Settlement' }]
    : baseLinks;

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const h = () => setScrolled(el.scrollTop > 10);
    el.addEventListener('scroll', h, { passive: true });
    return () => el.removeEventListener('scroll', h);
  }, []);

  const initial = rn(user?.name)?.[0]?.toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'linear-gradient(135deg,#070c1a 0%,#050b16 50%,#070c1a 100%)' }}>
      {/* Ambient */}
      <div aria-hidden="true" style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', top:'-10%', left:'5%', width:'45vw', height:'45vw', maxWidth:500, maxHeight:500, background:'radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 65%)', borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-10%', right:'5%', width:'40vw', height:'40vw', maxWidth:450, maxHeight:450, background:'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 65%)', borderRadius:'50%' }} />
      </div>

      {/* ── Desktop sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 relative z-10 flex-shrink-0"
        style={{ background:'rgba(8,13,28,0.98)', borderRight:'1px solid rgba(255,255,255,0.08)', boxShadow:'4px 0 40px rgba(0,0,0,0.5)' }}>
        <div className="flex flex-col h-full">

          <div className="p-5" style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3">
              <div style={{ position:'relative', flexShrink:0 }}>
                <div style={{ position:'absolute', inset:-4, borderRadius:'50%', background:'radial-gradient(circle, rgba(34,197,94,0.25) 0%, transparent 70%)', filter:'blur(6px)' }} />
                <img src="/messy-logo.png" alt="logo" style={{ width:52, height:52, objectFit:'contain', position:'relative', filter:'drop-shadow(0 0 10px rgba(34,197,94,0.6))' }} />
              </div>
              <div>
                <p style={{ fontFamily:"'Dancing Script', cursive", fontSize:'1.4rem', fontWeight:700, lineHeight:1.15,
                  background:'linear-gradient(135deg,#ffffff 0%,#d1fae5 30%,#6ee7b7 60%,#34d399 100%)',
                  WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                  The Messy Kitchen
                </p>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:2 }}>
                  <span className="badge-member">Member</span>
                  <span style={{ fontSize:10, color:'rgba(148,163,184,0.45)', letterSpacing:0.5 }}>Mess Portal</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
            {links.map(({ to, icon:Icon, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                    isActive ? 'text-green-400' : 'text-slate-400 hover:text-white'
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background:'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(16,185,129,0.08) 100%)',
                  border:'1px solid rgba(34,197,94,0.22)', boxShadow:'0 4px 16px rgba(34,197,94,0.07)',
                } : { border:'1px solid transparent' }}
              >
                <Icon size={17} />{label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4" style={{ borderTop:'1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-green-400 font-bold text-sm flex-shrink-0"
                style={{ background:'rgba(34,197,94,0.15)', border:'1.5px solid rgba(34,197,94,0.3)', boxShadow:'0 0 12px rgba(34,197,94,0.12)' }}>
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{rn(user?.name)}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <NotificationBell accentColor="#34d399" />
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

        {/* ── Mobile header ── */}
        <header className="lg:hidden flex items-center justify-between px-4" style={{
          height:64, flexShrink:0,
          background: scrolled ? 'rgba(7,11,24,0.94)' : 'rgba(7,11,24,0.76)',
          backdropFilter:'blur(36px) saturate(200%) brightness(1.06)',
          WebkitBackdropFilter:'blur(36px) saturate(200%) brightness(1.06)',
          borderBottom:`1px solid ${scrolled ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.07)'}`,
          boxShadow: scrolled
            ? '0 1px 0 rgba(255,255,255,0.07) inset, 0 6px 28px rgba(0,0,0,0.5)'
            : '0 1px 0 rgba(255,255,255,0.05) inset',
          transition:'background 0.35s, box-shadow 0.35s, border-color 0.35s',
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ position:'relative', flexShrink:0 }}>
              <div style={{ position:'absolute', inset:-6, borderRadius:'50%',
                background:'radial-gradient(circle, rgba(34,197,94,0.3) 0%, transparent 70%)',
                filter:'blur(8px)', pointerEvents:'none' }} />
              <img src="/messy-logo.png" alt="logo" style={{
                width:40, height:40, objectFit:'contain', position:'relative',
                filter:'drop-shadow(0 0 10px rgba(34,197,94,0.72)) drop-shadow(0 0 3px rgba(34,197,94,0.4))',
              }} />
            </div>
            <div>
              <p style={{
                fontFamily:"'Dancing Script', cursive", fontSize:'1.18rem', fontWeight:700, lineHeight:1.1,
                background:'linear-gradient(135deg,#ffffff 0%,#d1fae5 30%,#6ee7b7 65%,#34d399 100%)',
                WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
              }}>The Messy Kitchen</p>
              <div style={{ display:'flex', alignItems:'center', gap:5, marginTop:1 }}>
                <span className="badge-member" style={{ fontSize:9, padding:'1px 6px' }}>Member</span>
                <span style={{ fontSize:9, color:'rgba(148,163,184,0.38)', letterSpacing:0.4 }}>Mess Portal</span>
              </div>
            </div>
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <NotificationBell accentColor="#34d399" />
            <button onClick={handleLogout} title="Sign out" style={{
              width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
              background:'rgba(34,197,94,0.12)', border:'1.5px solid rgba(34,197,94,0.32)',
              color:'#34d399', fontWeight:700, fontSize:13, cursor:'pointer',
              boxShadow:'0 0 12px rgba(34,197,94,0.15)',
              WebkitTapHighlightColor:'transparent',
            }}>
              {initial}
            </button>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto" style={{ background:'#070c1a' }}>
          <div className="p-4 lg:p-6" style={{ paddingBottom:'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
            <BirthdayBanner />
            <Outlet />
          </div>
        </main>

        <BottomNav
          accentColor="#34d399"
          tabs={[
            { to:'/member',                  icon:LayoutDashboard, label:'Home',     end:true },
            { to:'/member/meals',            icon:UtensilsCrossed, label:'Meals',    badge:badges.meal },
            { to:'/member/history',          icon:History,         label:'History' },
            { to:'/member/expenses-history', icon:Receipt,         label:'Expenses', badge:badges.expense },
            ...(hasSettlement ? [{ to:'/member/settlement', icon:Calculator, label:'Settle', badge:badges.bill, iconColor:'#34d399', iconBg:'rgba(52,211,153,0.2)' }] : []),
          ]}
        />
      </div>
    </div>
  );
}
