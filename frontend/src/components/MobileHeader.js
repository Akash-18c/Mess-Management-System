import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/authStore';
import NotificationBell from './NotificationBell';

const rn = (n) => { const m = n?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (n || ''); };

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* iOS 26 glass style shared */
const GLASS = {
  background: 'rgba(255,255,255,0.10)',
  backdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  border: '1px solid rgba(255,255,255,0.20)',
  boxShadow:
    '0 8px 32px rgba(0,0,0,0.38),' +
    'inset 0 1.5px 0 rgba(255,255,255,0.30),' +
    'inset 0 -1px 0 rgba(0,0,0,0.12)',
};

export default function MobileHeader({ dashPath, accentColor, roleBadgeClass, roleLabel, scrolled }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const popRef = useRef(null);
  const avatarRef = useRef(null);

  const name    = rn(user?.name);
  const initial = name?.[0]?.toUpperCase() || '?';
  const since   = fmtDate(user?.joinDate || user?.createdAt);

  /* close popover on outside tap */
  useEffect(() => {
    if (!profileOpen) return;
    function h(e) {
      if (
        popRef.current && !popRef.current.contains(e.target) &&
        avatarRef.current && !avatarRef.current.contains(e.target)
      ) setProfileOpen(false);
    }
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [profileOpen]);

  async function handleLogout() {
    setProfileOpen(false);
    await logout();
    navigate('/login');
  }

  return (
    <>
      <header
        className="lg:hidden flex items-center justify-between"
        style={{
          height: 64, flexShrink: 0,
          paddingLeft: 16, paddingRight: 16,
          background: scrolled ? 'rgba(7,11,24,0.96)' : 'rgba(7,11,24,0.80)',
          backdropFilter: 'blur(36px) saturate(200%) brightness(1.06)',
          WebkitBackdropFilter: 'blur(36px) saturate(200%) brightness(1.06)',
          borderBottom: `1px solid ${scrolled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)'}`,
          boxShadow: scrolled
            ? '0 1px 0 rgba(255,255,255,0.08) inset, 0 6px 28px rgba(0,0,0,0.55)'
            : '0 1px 0 rgba(255,255,255,0.05) inset',
          transition: 'background 0.3s, box-shadow 0.3s, border-color 0.3s',
          position: 'relative', zIndex: 50,
        }}
      >
        {/* ── Left: logo + name (tappable → dashboard) ── */}
        <button
          onClick={() => navigate(dashPath)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          {/* logo with glow halo */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              position: 'absolute', inset: -7, borderRadius: '50%',
              background: `radial-gradient(circle, ${accentColor}44 0%, transparent 70%)`,
              filter: 'blur(8px)', pointerEvents: 'none',
            }} />
            <img
              src="/messy-logo.png" alt="logo"
              style={{
                width: 40, height: 40, objectFit: 'contain', position: 'relative',
                filter: `drop-shadow(0 0 10px ${accentColor}bb) drop-shadow(0 0 3px ${accentColor}66)`,
              }}
            />
          </div>

          {/* name + badge */}
          <div style={{ textAlign: 'left' }}>
            <p style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: '1.18rem', fontWeight: 700, lineHeight: 1.1,
              background: `linear-gradient(135deg, #ffffff 0%, #e2e8f0 40%, ${accentColor} 100%)`,
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              margin: 0,
            }}>
              The Messy Kitchen
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
              <span className={roleBadgeClass} style={{ fontSize: 9, padding: '1px 6px' }}>{roleLabel}</span>
              <span style={{ fontSize: 9, color: 'rgba(148,163,184,0.40)', letterSpacing: 0.4 }}>Mess Portal</span>
            </div>
          </div>
        </button>

        {/* ── Right: notification bell + avatar ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
          <NotificationBell accentColor={accentColor} />

          {/* avatar button */}
          <button
            ref={avatarRef}
            onClick={() => setProfileOpen(o => !o)}
            style={{
              width: 36, height: 36, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `${accentColor}1e`,
              border: `1.5px solid ${accentColor}55`,
              color: accentColor, fontWeight: 700, fontSize: 14,
              cursor: 'pointer',
              boxShadow: `0 0 14px ${accentColor}33`,
              WebkitTapHighlightColor: 'transparent',
              transition: 'transform 0.15s',
              transform: profileOpen ? 'scale(0.92)' : 'scale(1)',
            }}
          >
            {initial}
          </button>
        </div>
      </header>

      {/* ── Profile popover ── */}
      <AnimatePresence>
        {profileOpen && (
          <>
            {/* backdrop */}
            <motion.div
              key="prof-bd"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setProfileOpen(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 200,
                background: 'rgba(0,0,0,0.40)',
                backdropFilter: 'blur(5px) brightness(0.75)',
                WebkitBackdropFilter: 'blur(5px) brightness(0.75)',
              }}
            />

            {/* popover card */}
            <motion.div
              ref={popRef}
              key="prof-card"
              initial={{ opacity: 0, scale: 0.88, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.90, y: -6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              style={{
                position: 'fixed', top: 72, right: 12,
                zIndex: 201, width: 220,
                borderRadius: 20,
                overflow: 'hidden',
                ...GLASS,
              }}
            >
              {/* top shine */}
              <span style={{
                position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
                background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)',
                pointerEvents: 'none',
              }} />

              {/* avatar + name */}
              <div style={{ padding: '18px 16px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: `${accentColor}22`,
                  border: `2px solid ${accentColor}55`,
                  boxShadow: `0 0 16px ${accentColor}33`,
                  color: accentColor, fontWeight: 700, fontSize: 18,
                }}>
                  {initial}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{
                    fontSize: 14, fontWeight: 700, color: '#ffffff',
                    margin: 0, lineHeight: 1.2,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {name}
                  </p>
                  <p style={{ fontSize: 10, color: 'rgba(148,163,184,0.65)', margin: '3px 0 0', letterSpacing: 0.2 }}>
                    {user?.email}
                  </p>
                </div>
              </div>

              {/* divider */}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.10)', margin: '0 12px' }} />

              {/* member since */}
              <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <User size={13} style={{ color: 'rgba(148,163,184,0.55)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 9, color: 'rgba(148,163,184,0.45)', letterSpacing: 0.5, textTransform: 'uppercase', margin: 0 }}>
                    Member since
                  </p>
                  <p style={{ fontSize: 12, color: 'rgba(226,232,240,0.85)', fontWeight: 600, margin: '1px 0 0' }}>
                    {since}
                  </p>
                </div>
              </div>

              {/* divider */}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.10)', margin: '0 12px' }} />

              {/* logout button — iOS glass style */}
              <div style={{ padding: '10px 10px 12px' }}>
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '10px 16px',
                    borderRadius: 999,
                    background: 'rgba(239,68,68,0.14)',
                    border: '1px solid rgba(239,68,68,0.30)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 8px rgba(239,68,68,0.15)',
                    color: '#f87171', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer',
                    WebkitTapHighlightColor: 'transparent',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                  }}
                >
                  <LogOut size={15} strokeWidth={2} />
                  Sign Out
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
