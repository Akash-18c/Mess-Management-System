import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

/* ── inject keyframes + styles once ── */
if (!document.getElementById('bnav-style')) {
  const s = document.createElement('style');
  s.id = 'bnav-style';
  s.textContent = `
    @keyframes bnavPop {
      0%   { transform: scale(0.82); opacity: 0; }
      60%  { transform: scale(1.08); opacity: 1; }
      100% { transform: scale(1);    opacity: 1; }
    }
    @keyframes bnavBadgePop {
      0%   { transform: scale(0); }
      70%  { transform: scale(1.25); }
      100% { transform: scale(1); }
    }
    @keyframes bnavDotPulse {
      0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.55); }
      50%     { box-shadow: 0 0 0 4px rgba(239,68,68,0); }
    }
    .bnav-pill-enter { animation: bnavPop 0.32s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-badge-pop  { animation: bnavBadgePop 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-dot-pulse  { animation: bnavDotPulse 1.8s ease-in-out infinite; }
    .bnav-tab:active { transform: scale(0.88); }
    .bnav-tab { transition: transform 0.15s cubic-bezier(0.34,1.56,0.64,1); }
  `;
  document.head.appendChild(s);
}

/* ── Badge dot ── */
function BadgeDot() {
  return (
    <span
      className="bnav-dot-pulse bnav-badge-pop"
      style={{
        position: 'absolute',
        top: 1,
        right: 1,
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: '#ef4444',
        border: '1.5px solid rgba(18,22,36,0.95)',
        display: 'block',
        zIndex: 10,
      }}
    />
  );
}

/* ── Single Tab ── */
function Tab({ to, end, icon: Icon, label, badge, accentColor, activeBg }) {
  return (
    <NavLink
      to={to}
      end={end}
      className="bnav-tab"
      style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
               justifyContent: 'center', gap: 3, padding: '6px 4px 5px',
               textDecoration: 'none', position: 'relative', WebkitTapHighlightColor: 'transparent',
               userSelect: 'none', minWidth: 0 }}
    >
      {({ isActive }) => (
        <>
          {/* pill highlight */}
          <span
            className={isActive ? 'bnav-pill-enter' : ''}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 16,
              background: isActive ? activeBg : 'transparent',
              transition: 'background 0.2s',
              zIndex: 0,
            }}
          />

          {/* icon wrapper */}
          <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon
              size={22}
              strokeWidth={isActive ? 2.2 : 1.8}
              style={{
                color: isActive ? accentColor : 'rgba(148,163,184,0.75)',
                filter: isActive ? `drop-shadow(0 0 6px ${accentColor}88)` : 'none',
                transition: 'color 0.2s, filter 0.2s',
              }}
            />
            {badge && <BadgeDot />}
          </span>

          {/* label */}
          <span style={{
            position: 'relative', zIndex: 1,
            fontSize: 10, fontWeight: isActive ? 700 : 500, letterSpacing: 0.1,
            color: isActive ? accentColor : 'rgba(148,163,184,0.65)',
            transition: 'color 0.2s, font-weight 0.1s',
            lineHeight: 1, whiteSpace: 'nowrap',
          }}>
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}

/* ── Main BottomNav ── */
export default function BottomNav({ tabs, accentColor = '#f5a623', activeBg }) {
  const resolvedActiveBg = activeBg || `${accentColor}22`;

  return (
    <nav
      style={{
        position: 'fixed',
        left: 10,
        right: 10,
        bottom: 10,
        zIndex: 999,
        /* iOS safe area */
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        /* true iOS liquid glass */
        background: 'rgba(18,22,36,0.72)',
        backdropFilter: 'blur(40px) saturate(180%) brightness(1.08)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.08)',
        border: '1px solid rgba(255,255,255,0.13)',
        borderRadius: 28,
        boxShadow:
          '0 8px 32px rgba(0,0,0,0.55), ' +
          '0 2px 8px rgba(0,0,0,0.35), ' +
          'inset 0 1px 0 rgba(255,255,255,0.18), ' +
          'inset 0 -1px 0 rgba(0,0,0,0.25)',
        display: 'flex',
        alignItems: 'stretch',
        overflow: 'hidden',
      }}
      /* hide on lg+ via inline media — Tailwind md:hidden won't work on inline style,
         so we use a wrapper class instead */
      className="lg:hidden"
    >
      {/* top shine line */}
      <span style={{
        position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
        background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)',
        pointerEvents: 'none', zIndex: 2,
      }} />

      {tabs.map(t => (
        <Tab
          key={t.to}
          {...t}
          accentColor={accentColor}
          activeBg={resolvedActiveBg}
        />
      ))}
    </nav>
  );
}
