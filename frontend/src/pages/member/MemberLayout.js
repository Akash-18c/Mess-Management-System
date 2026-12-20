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
  { to: '/member',                  icon: LayoutDashboard, label: 'Dashboard',        end: true },
  { to: '/member/meals',            icon: UtensilsCrossed, label: 'Meals' },
  { to: '/member/history',          icon: History,         label: 'History' },
  { to: '/member/expenses-history', icon: Receipt,         label: 'Expenses History' },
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
    ? [...baseLinks, { to: '/member/settlement', icon: Calculator, label: 'Settlement' }]
    : baseLinks;

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 10);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const initial = rn(user?.name)?.[0]?.toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'linear-gradient(135deg,#070c1a 0%,#050b16 50%,#070c1a 100%)' }}>
      {/* Ambient */}
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '-10%', left: '5%', width: '45vw', height: '45vw', maxWidth: 500, maxHeight: 500, background: 'radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 65%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '5%', width: '40vw', height: '40vw', maxWidth: 450, maxHeight: 450, background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 65%)', borderRadius: '50%' }} />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 relative z-10 flex-shrink-0" style={{ background: 'rgba(8,13,28,0.98)', borderRight: '1px solid rgba(255,255,255,0.08)', boxShadow: '4px 0 40px rgba(0,0,0,0.5)' }}>
        <div className="flex flex-col h-full">
          <div className="p-5 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              <img src="/messy-logo.png" alt="logo" className="w-14 h-14 object-contain" style={{ filter: 'drop-shadow(0 0 6px rgba(34,197,94,0.5))' }} />
              <div>
                <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.35rem', fontWeight: 700, background: 'linear-gradient(135deg,#ffffff 0%,#d1fae5 40%,#6ee7b7 70%,#fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1.2 }}>The Messy Kitchen</p>
                <span className="badge-member">Member</span>
              </div>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
            {links.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                    isActive ? 'text-green-400' : 'text-slate-400 hover:text-white'
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background: 'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(16,185,129,0.08) 100%)',
                  border: '1px solid rgba(34,197,94,0.25)',
                  boxShadow: '0 4px 16px rgba(34,197,94,0.08)',
                } : { border: '1px solid transparent' }}
              >
                <Icon size={17} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-700/50">
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-green-400 font-bold text-sm flex-shrink-0" style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.25)' }}>{initial}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{rn(user?.name)}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <NotificationBell accentColor="#34d399" />
            </div>
            <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-all"
              style={{ color: '#f87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.18)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4" style={{
          height: 64, flexShrink: 0,
          background: scrolled ? 'rgba(8,12,26,0.92)' : 'rgba(8,12,26,0.78)',
          backdropFilter: 'blur(32px) saturate(180%)',
          WebkitBackdropFilter: 'blur(32px) saturate(180%)',
          borderBottom: `1px solid ${scrolled ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.07)'}`,
          boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.45)' : '0 1px 0 rgba(255,255,255,0.05)',
          transition: 'background 0.3s, box-shadow 0.3s',
        }}>
          <div className="flex items-center gap-2.5">
            <div style={{ position: 'relative' }}>
              <img src="/messy-logo.png" alt="logo" style={{ width: 38, height: 38, objectFit: 'contain', filter: 'drop-shadow(0 0 10px rgba(34,197,94,0.65)) drop-shadow(0 0 4px rgba(34,197,94,0.35))' }} />
            </div>
            <div>
              <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.1, background: 'linear-gradient(135deg,#ffffff 0%,#d1fae5 35%,#6ee7b7 65%,#fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>The Messy Kitchen</p>
              <span className="badge-member" style={{ fontSize: 9, padding: '1px 6px' }}>Member</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell accentColor="#34d399" />
            <button onClick={handleLogout} style={{
              width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: 'rgba(34,197,94,0.12)',
              border: '1.5px solid rgba(34,197,94,0.3)', cursor: 'pointer',
              color: '#34d399', fontWeight: 700, fontSize: 13,
              WebkitTapHighlightColor: 'transparent',
            }} title="Sign out">
              {initial}
            </button>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto" style={{ background: '#070c1a' }}>
          <div className="p-4 lg:p-6" style={{ paddingBottom: 'calc(84px + env(safe-area-inset-bottom, 0px))' }}>
            <BirthdayBanner />
            <Outlet />
          </div>
        </main>

        <BottomNav
          accentColor="#34d399"
          tabs={[
            { to: '/member',                  icon: LayoutDashboard, label: 'Home',     end: true },
            { to: '/member/meals',            icon: UtensilsCrossed, label: 'Meals',    badge: badges.meal },
            { to: '/member/history',          icon: History,         label: 'History' },
            { to: '/member/expenses-history', icon: Receipt,         label: 'Expenses', badge: badges.expense },
            ...(hasSettlement ? [{ to: '/member/settlement', icon: Calculator, label: 'Settle', badge: badges.bill }] : []),
          ]}
        />
      </div>
    </div>
  );
}
