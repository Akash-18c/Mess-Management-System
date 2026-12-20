import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { MoreHorizontal, X } from 'lucide-react';

/* ── inject styles once ── */
if (!document.getElementById('bnav-style')) {
  const s = document.createElement('style');
  s.id = 'bnav-style';
  s.textContent = `
    @keyframes bnavIconPop {
      0%   { transform: scale(0.7) translateY(4px); opacity: 0; }
      55%  { transform: scale(1.18) translateY(-2px); opacity: 1; }
      100% { transform: scale(1) translateY(0); opacity: 1; }
    }
    @keyframes bnavLabelSlide {
      0%   { opacity: 0; transform: translateY(4px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes bnavBadgePop {
      0%   { transform: scale(0) rotate(-20deg); }
      65%  { transform: scale(1.3) rotate(5deg); }
      100% { transform: scale(1) rotate(0); }
    }
    @keyframes bnavDotPulse {
      0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.6); }
      50%     { box-shadow: 0 0 0 5px rgba(239,68,68,0); }
    }
    @keyframes bnavTrayIn {
      0%   { opacity: 0; transform: translateY(100%) scale(0.92); }
      60%  { transform: translateY(-6px) scale(1.01); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes bnavTrayOut {
      0%   { opacity: 1; transform: translateY(0) scale(1); }
      100% { opacity: 0; transform: translateY(60%) scale(0.94); }
    }
    @keyframes bnavOverlayIn  { from { opacity:0 } to { opacity:1 } }
    @keyframes bnavOverlayOut { from { opacity:1 } to { opacity:0 } }
    @keyframes bnavTrayItemIn {
      0%   { opacity:0; transform: translateY(16px) scale(0.88); }
      100% { opacity:1; transform: translateY(0) scale(1); }
    }
    @keyframes bnavPillIn {
      0%   { transform: scaleX(0.4) scaleY(0.6); opacity:0; }
      55%  { transform: scaleX(1.08) scaleY(1.12); opacity:1; }
      100% { transform: scaleX(1) scaleY(1); opacity:1; }
    }
    .bnav-icon-active  { animation: bnavIconPop 0.38s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-label-active { animation: bnavLabelSlide 0.28s ease forwards; }
    .bnav-badge-pop    { animation: bnavBadgePop 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-dot-pulse    { animation: bnavDotPulse 2s ease-in-out infinite; }
    .bnav-pill-in      { animation: bnavPillIn 0.32s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-tab { -webkit-tap-highlight-color: transparent; user-select: none; }
    .bnav-tab:active > span { transform: scale(0.84) !important; }
    .bnav-tray-in  { animation: bnavTrayIn  0.38s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-tray-out { animation: bnavTrayOut 0.26s cubic-bezier(0.4,0,1,1) forwards; }
    .bnav-overlay-in  { animation: bnavOverlayIn  0.22s ease forwards; }
    .bnav-overlay-out { animation: bnavOverlayOut 0.22s ease forwards; }
  `;
  document.head.appendChild(s);
}

function BadgeDot() {
  return (
    <span className="bnav-badge-pop bnav-dot-pulse" style={{
      position: 'absolute', top: 0, right: -1,
      width: 8, height: 8, borderRadius: '50%',
      background: '#ef4444',
      border: '1.5px solid rgba(10,14,28,0.95)',
      display: 'block', zIndex: 10,
    }} />
  );
}

function Tab({ to, end, icon: Icon, label, badge, accentColor, activeBg, onClick }) {
  const prevActive = useRef(false);
  return (
    <NavLink to={to} end={end} className="bnav-tab"
      style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
               justifyContent: 'center', gap: 2, padding: '8px 2px 6px',
               textDecoration: 'none', position: 'relative', minWidth: 0 }}
      onClick={onClick}
    >
      {({ isActive }) => {
        const justActivated = isActive && !prevActive.current;
        prevActive.current = isActive;
        return (
          <>
            {/* pill */}
            {isActive && (
              <span className="bnav-pill-in" style={{
                position: 'absolute', top: 4, left: '12%', right: '12%', bottom: 4,
                borderRadius: 14, background: activeBg, zIndex: 0,
              }} />
            )}
            {/* icon */}
            <span className={justActivated ? 'bnav-icon-active' : ''}
              style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center',
                       justifyContent: 'center', transition: 'transform 0.15s' }}>
              <Icon
                size={22}
                strokeWidth={isActive ? 2.3 : 1.7}
                style={{
                  color: isActive ? accentColor : 'rgba(148,163,184,0.7)',
                  filter: isActive ? `drop-shadow(0 0 7px ${accentColor}99)` : 'none',
                  transition: 'color 0.2s, filter 0.2s, stroke-width 0.15s',
                }}
              />
              {badge && <BadgeDot />}
            </span>
            {/* label */}
            <span className={justActivated ? 'bnav-label-active' : ''}
              style={{
                position: 'relative', zIndex: 1,
                fontSize: 10, fontWeight: isActive ? 700 : 500,
                letterSpacing: 0.15,
                color: isActive ? accentColor : 'rgba(148,163,184,0.6)',
                transition: 'color 0.2s',
                lineHeight: 1, whiteSpace: 'nowrap',
              }}>
              {label}
            </span>
          </>
        );
      }}
    </NavLink>
  );
}

/* ── More tray item ── */
function TrayItem({ to, end, icon: Icon, label, badge, accentColor, delay, onClose }) {
  return (
    <NavLink to={to} end={end}
      onClick={onClose}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '11px 16px', borderRadius: 14, textDecoration: 'none',
        animation: `bnavTrayItemIn 0.32s cubic-bezier(0.34,1.56,0.64,1) ${delay}ms both`,
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {({ isActive }) => (
        <>
          <span style={{
            width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0, position: 'relative',
            background: isActive ? `${accentColor}22` : 'rgba(255,255,255,0.06)',
            border: `1px solid ${isActive ? `${accentColor}44` : 'rgba(255,255,255,0.09)'}`,
          }}>
            <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8}
              style={{ color: isActive ? accentColor : 'rgba(148,163,184,0.8)',
                       filter: isActive ? `drop-shadow(0 0 5px ${accentColor}88)` : 'none' }} />
            {badge && <BadgeDot />}
          </span>
          <span style={{
            fontSize: 14, fontWeight: isActive ? 700 : 500,
            color: isActive ? accentColor : 'rgba(203,213,225,0.9)',
          }}>{label}</span>
          {isActive && (
            <span style={{
              marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%',
              background: accentColor, boxShadow: `0 0 8px ${accentColor}`,
            }} />
          )}
        </>
      )}
    </NavLink>
  );
}

const glassStyle = {
  background: 'rgba(10,14,28,0.78)',
  backdropFilter: 'blur(48px) saturate(200%) brightness(1.1)',
  WebkitBackdropFilter: 'blur(48px) saturate(200%) brightness(1.1)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 28,
  boxShadow:
    '0 -2px 40px rgba(0,0,0,0.6), ' +
    '0 8px 32px rgba(0,0,0,0.5), ' +
    '0 2px 8px rgba(0,0,0,0.3), ' +
    'inset 0 1.5px 0 rgba(255,255,255,0.2), ' +
    'inset 0 -1px 0 rgba(0,0,0,0.3), ' +
    'inset 0 0 0 0.5px rgba(255,255,255,0.06)',
};

export default function BottomNav({ tabs, accentColor = '#f5a623' }) {
  const [trayOpen, setTrayOpen] = useState(false);
  const [trayClosing, setTrayClosing] = useState(false);
  const location = useLocation();
  const activeBg = `${accentColor}20`;

  const MAX = 5;
  const mainTabs = tabs.length <= MAX ? tabs : tabs.slice(0, MAX - 1);
  const moreTabs = tabs.length > MAX ? tabs.slice(MAX - 1) : [];
  const hasMore = moreTabs.length > 0;
  const moreIsActive = moreTabs.some(t => {
    if (t.end) return location.pathname === t.to;
    return location.pathname.startsWith(t.to);
  });

  // close tray on route change
  useEffect(() => { closeTray(); }, [location.pathname]);

  function closeTray() {
    if (!trayOpen) return;
    setTrayClosing(true);
    setTimeout(() => { setTrayOpen(false); setTrayClosing(false); }, 240);
  }
  function toggleTray() { trayOpen ? closeTray() : setTrayOpen(true); }

  return (
    <>
      {/* More tray overlay */}
      {(trayOpen || trayClosing) && (
        <div
          className={trayClosing ? 'bnav-overlay-out' : 'bnav-overlay-in'}
          onClick={closeTray}
          style={{
            position: 'fixed', inset: 0, zIndex: 997,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        />
      )}

      {/* More tray panel */}
      {(trayOpen || trayClosing) && (
        <div
          className={`lg:hidden ${trayClosing ? 'bnav-tray-out' : 'bnav-tray-in'}`}
          style={{
            position: 'fixed', left: 10, right: 10,
            bottom: `calc(80px + env(safe-area-inset-bottom, 0px) + 10px)`,
            zIndex: 998,
            ...glassStyle,
            borderRadius: 24,
            padding: '8px 4px',
          }}
        >
          {/* shine */}
          <span style={{
            position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
            background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)',
            pointerEvents: 'none',
          }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '6px 16px 4px' }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.8,
                           color: 'rgba(148,163,184,0.5)', textTransform: 'uppercase' }}>More</span>
            <button onClick={closeTray} style={{
              width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer',
              WebkitTapHighlightColor: 'transparent',
            }}>
              <X size={13} color="rgba(148,163,184,0.8)" />
            </button>
          </div>
          {moreTabs.map((t, i) => (
            <TrayItem key={t.to} {...t} accentColor={accentColor} delay={i * 40} onClose={closeTray} />
          ))}
        </div>
      )}

      {/* Main nav bar */}
      <nav
        className="lg:hidden"
        style={{
          position: 'fixed', left: 10, right: 10,
          bottom: `calc(env(safe-area-inset-bottom, 0px) + 10px)`,
          zIndex: 999,
          height: 64,
          ...glassStyle,
          display: 'flex', alignItems: 'stretch', overflow: 'hidden',
        }}
      >
        {/* top shine */}
        <span style={{
          position: 'absolute', top: 0, left: '12%', right: '12%', height: 1,
          background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.5),transparent)',
          pointerEvents: 'none', zIndex: 2,
        }} />

        {mainTabs.map(t => (
          <Tab key={t.to} {...t} accentColor={accentColor} activeBg={activeBg} />
        ))}

        {hasMore && (
          <button
            className="bnav-tab"
            onClick={toggleTray}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: 2, padding: '8px 2px 6px',
              background: 'none', border: 'none', cursor: 'pointer',
              position: 'relative', minWidth: 0,
            }}
          >
            {(trayOpen || moreIsActive) && (
              <span className="bnav-pill-in" style={{
                position: 'absolute', top: 4, left: '12%', right: '12%', bottom: 4,
                borderRadius: 14, background: activeBg, zIndex: 0,
              }} />
            )}
            <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center',
                           justifyContent: 'center', transition: 'transform 0.2s' }}>
              {trayOpen
                ? <X size={22} strokeWidth={2.2}
                    style={{ color: accentColor, filter: `drop-shadow(0 0 7px ${accentColor}99)` }} />
                : <MoreHorizontal size={22} strokeWidth={1.7}
                    style={{ color: moreIsActive ? accentColor : 'rgba(148,163,184,0.7)',
                             filter: moreIsActive ? `drop-shadow(0 0 7px ${accentColor}99)` : 'none',
                             transition: 'color 0.2s' }} />
              }
            </span>
            <span style={{
              position: 'relative', zIndex: 1,
              fontSize: 10, fontWeight: (trayOpen || moreIsActive) ? 700 : 500,
              color: (trayOpen || moreIsActive) ? accentColor : 'rgba(148,163,184,0.6)',
              transition: 'color 0.2s', lineHeight: 1,
            }}>
              {trayOpen ? 'Close' : 'More'}
            </span>
          </button>
        )}
      </nav>
    </>
  );
}
