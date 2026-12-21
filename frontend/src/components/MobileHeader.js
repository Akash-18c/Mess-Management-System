import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/authStore';
import NotificationBell from './NotificationBell';

const rn = (n) => { const m = n?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (n || ''); };

const PROFILE_IMG  = 'https://i.pinimg.com/736x/db/56/4c/db564cf540741e6969c37758c306e1c0.jpg';
const EXPENSIVE_IMG = 'https://i.pinimg.com/1200x/96/68/25/966825cfbb44d3abc52e519eba0060c8.jpg';

function getProfileImg(rate) {
  return rate >= 55 ? EXPENSIVE_IMG : PROFILE_IMG;
}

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
  const { user, logout, liveMealRate } = useAuthStore();
  const profileImg = getProfileImg(liveMealRate);
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const popRef = useRef(null);
  const avatarRef = useRef(null);

  const name = rn(user?.name);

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
          position: 'sticky', top: 0, zIndex: 50,
          background: scrolled
            ? 'rgba(4,8,20,0.92)'
            : 'rgba(4,8,20,0.30)',
          backdropFilter: scrolled
            ? 'blur(24px) saturate(220%) brightness(1.08)'
            : 'blur(12px) saturate(160%) brightness(1.04)',
          WebkitBackdropFilter: scrolled
            ? 'blur(24px) saturate(220%) brightness(1.08)'
            : 'blur(12px) saturate(160%) brightness(1.04)',
          borderBottom: `1px solid ${scrolled ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.04)'}`,
          boxShadow: scrolled
            ? `0 1px 0 rgba(255,255,255,0.09) inset, 0 8px 32px rgba(0,0,0,0.60), 0 0 0 1px ${accentColor}18`
            : 'none',
          transition: 'background 0.35s ease, backdrop-filter 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease',
        }}
      >
        {/* Accent glow strip at bottom */}
        <div style={{
          position: 'absolute', bottom: 0, left: '10%', right: '10%', height: 1,
          background: `linear-gradient(90deg, transparent, ${accentColor}55, transparent)`,
          pointerEvents: 'none',
        }} />

        {/* ── Left: logo + name ── */}
        <button
          onClick={() => navigate(dashPath)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {/* Outer glow ring */}
            <div style={{
              position: 'absolute', inset: -8, borderRadius: '50%',
              background: `radial-gradient(circle, ${accentColor}55 0%, transparent 70%)`,
              filter: 'blur(10px)', pointerEvents: 'none',
            }} />
            {/* Inner ring */}
            <div style={{
              position: 'absolute', inset: -2, borderRadius: '50%',
              border: `1px solid ${accentColor}33`,
              pointerEvents: 'none',
            }} />
            <img
              src="/messy-logo.png" alt="logo"
              style={{
                width: 38, height: 38, objectFit: 'contain', position: 'relative',
                filter: `drop-shadow(0 0 12px ${accentColor}cc) drop-shadow(0 0 4px ${accentColor}77)`,
              }}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <p style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.1,
              background: `linear-gradient(135deg, #ffffff 0%, #e2e8f0 35%, ${accentColor}dd 100%)`,
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              margin: 0,
              filter: `drop-shadow(0 0 8px ${accentColor}44)`,
            }}>
              The Messy Kitchen
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
              <span className={roleBadgeClass} style={{ fontSize: 9, padding: '1px 6px' }}>{roleLabel}</span>
              <span style={{
                fontSize: 9, color: 'rgba(148,163,184,0.45)', letterSpacing: 0.4,
                borderLeft: '1px solid rgba(255,255,255,0.10)', paddingLeft: 5,
              }}>Mess Portal</span>
            </div>
          </div>
        </button>

        {/* ── Right: bell + avatar ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
          <NotificationBell accentColor={accentColor} />

          {/* Avatar button with glow ring */}
          <button
            ref={avatarRef}
            onClick={() => setProfileOpen(o => !o)}
            style={{
              width: 38, height: 38, borderRadius: '50%',
              overflow: 'hidden', padding: 0,
              border: `2px solid ${accentColor}88`,
              cursor: 'pointer',
              boxShadow: `0 0 0 3px ${accentColor}22, 0 0 18px ${accentColor}44`,
              WebkitTapHighlightColor: 'transparent',
              transition: 'transform 0.15s, box-shadow 0.15s',
              transform: profileOpen ? 'scale(0.90)' : 'scale(1)',
              background: 'transparent',
              flexShrink: 0,
            }}
          >
            <img
              src={profileImg}
              alt="profile"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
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
                background: 'rgba(0,0,0,0.50)',
                backdropFilter: 'blur(6px) brightness(0.70)',
                WebkitBackdropFilter: 'blur(6px) brightness(0.70)',
              }}
            />

            {/* popover card — centered at top */}
            <motion.div
              ref={popRef}
              key="prof-card"
              initial={{ opacity: 0, scale: 0.85, y: -16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: -10 }}
              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
              style={{
                position: 'fixed',
                top: 72,
                left: 'calc(50% - 130px)',
                zIndex: 201,
                width: 260,
                borderRadius: 24,
                overflow: 'hidden',
                ...GLASS,
              }}
            >
              {/* top shine line */}
              <span style={{
                position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
                background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.60),transparent)',
                pointerEvents: 'none',
              }} />

              {/* ── Profile pic centered at top ── */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 24, paddingBottom: 16, paddingLeft: 16, paddingRight: 16 }}>
                {/* Avatar with accent ring */}
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  overflow: 'hidden',
                  border: `3px solid ${liveMealRate >= 55 ? 'rgba(248,113,113,0.70)' : accentColor + '77'}`,
                  boxShadow: liveMealRate >= 55
                    ? '0 0 0 4px rgba(248,113,113,0.18), 0 8px 24px rgba(0,0,0,0.45)'
                    : `0 0 0 4px ${accentColor}22, 0 8px 24px rgba(0,0,0,0.45)`,
                  marginBottom: 12,
                  flexShrink: 0,
                }}>
                  <img
                    src={profileImg}
                    alt="profile"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>

                {/* Name */}
                <p style={{
                  fontSize: 16, fontWeight: 700, color: '#ffffff',
                  margin: 0, lineHeight: 1.2, textAlign: 'center',
                  letterSpacing: 0.2,
                }}>
                  {name}
                </p>

                {/* Username / email */}
                <p style={{
                  fontSize: 11, color: 'rgba(148,163,184,0.65)',
                  margin: '4px 0 0', textAlign: 'center', letterSpacing: 0.2,
                }}>
                  {user?.email}
                </p>

                {/* Member since */}
                <div style={{
                  marginTop: 10,
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 999,
                  padding: '4px 12px',
                }}>
                  <span style={{ fontSize: 10, color: 'rgba(148,163,184,0.50)', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                    Member since
                  </span>
                  <span style={{ fontSize: 11, color: 'rgba(226,232,240,0.85)', fontWeight: 600 }}>
                    August 2026
                  </span>
                </div>
              </div>

              {/* divider */}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.10)', margin: '0 14px' }} />

              {/* Sign out button */}
              <div style={{ padding: '12px 12px 14px' }}>
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '11px 16px',
                    borderRadius: 999,
                    background: 'rgba(239,68,68,0.14)',
                    border: '1px solid rgba(239,68,68,0.32)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 10px rgba(239,68,68,0.18)',
                    color: '#f87171', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer',
                    WebkitTapHighlightColor: 'transparent',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    letterSpacing: 0.3,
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
