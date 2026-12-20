import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useReducedMotion,
} from 'framer-motion';

/* ─── badge dot (pure CSS, no framer needed) ─── */
if (!document.getElementById('bnav-badge-style')) {
  const s = document.createElement('style');
  s.id = 'bnav-badge-style';
  s.textContent = `
    @keyframes bnavBadgePop {
      0%   { transform:scale(0) rotate(-20deg); }
      65%  { transform:scale(1.35) rotate(6deg); }
      100% { transform:scale(1) rotate(0); }
    }
    @keyframes bnavDotPulse {
      0%,100% { box-shadow:0 0 0 0 rgba(239,68,68,0.65); }
      50%     { box-shadow:0 0 0 5px rgba(239,68,68,0); }
    }
    .bnav-badge { animation: bnavBadgePop 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-pulse { animation: bnavDotPulse 2s ease-in-out infinite; }
  `;
  document.head.appendChild(s);
}

function BadgeDot() {
  return (
    <span className="bnav-badge bnav-pulse" style={{
      position: 'absolute', top: 1, right: -2,
      width: 7, height: 7, borderRadius: '50%',
      background: '#ef4444',
      border: '1.5px solid rgba(8,12,26,0.9)',
      display: 'block', zIndex: 10,
    }} />
  );
}

/* ─── spring configs ─── */
const PILL_SPRING   = { type: 'spring', stiffness: 400, damping: 32 };
const ITEM_SPRING   = { type: 'spring', stiffness: 380, damping: 28 };
const EXPAND_SPRING = { type: 'spring', stiffness: 340, damping: 30 };

/* ─── glass styles ─── */
const BAR_STYLE = {
  background: 'rgba(255,255,255,0.10)',
  backdropFilter: 'blur(40px) saturate(180%) brightness(1.15)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.15)',
  border: '1px solid rgba(255,255,255,0.20)',
  boxShadow:
    '0 8px 32px rgba(0,0,0,0.35),' +
    'inset 0 1.5px 0 rgba(255,255,255,0.28),' +
    'inset 0 -1px 0 rgba(0,0,0,0.15),' +
    'inset 0 0 0 0.5px rgba(255,255,255,0.08)',
};

/* ─── single tab button ─── */
function GlassTab({ tab, isActive, isHome, expanded, onTap, reducedMotion }) {
  const Icon = tab.icon;

  return (
    <motion.button
      layout
      onClick={onTap}
      whileTap={{ scale: reducedMotion ? 1 : 0.92 }}
      transition={ITEM_SPRING}
      style={{
        position: 'relative',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 3,
        padding: isHome ? '7px 14px' : '7px 0',
        flex: isHome ? '0 0 auto' : '1 1 0',
        minWidth: 0,
        background: 'none', border: 'none', cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
        borderRadius: 999,
        zIndex: 1,
      }}
    >
      {/* sliding glass capsule */}
      {isActive && (
        <motion.span
          layoutId="glass-pill"
          transition={reducedMotion ? { duration: 0.15 } : PILL_SPRING}
          style={{
            position: 'absolute', inset: 0,
            borderRadius: 999,
            background: 'rgba(255,255,255,0.20)',
            border: '1px solid rgba(255,255,255,0.25)',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.35),' +
              'inset 0 -1px 0 rgba(0,0,0,0.12),' +
              '0 2px 12px rgba(0,0,0,0.25)',
            zIndex: 0,
          }}
        />
      )}

      {/* icon */}
      <span style={{ position: 'relative', zIndex: 1 }}>
        <Icon
          size={21}
          strokeWidth={isActive ? 2.1 : 1.8}
          style={{
            color: isActive ? '#ffffff' : 'rgba(255,255,255,0.58)',
            filter: isActive ? 'drop-shadow(0 0 6px rgba(255,255,255,0.5))' : 'none',
            transition: 'color 0.18s, filter 0.18s',
            display: 'block',
          }}
        />
        {tab.badge && <BadgeDot />}
      </span>

      {/* label */}
      <span style={{
        position: 'relative', zIndex: 1,
        fontSize: 10, fontWeight: isActive ? 700 : 500,
        letterSpacing: 0.15, lineHeight: 1,
        color: isActive ? '#ffffff' : 'rgba(255,255,255,0.55)',
        transition: 'color 0.18s',
        whiteSpace: 'nowrap',
      }}>
        {tab.label}
      </span>
    </motion.button>
  );
}

/* ─── main component ─── */
export default function BottomNav({ mainTabs, moreTabs = [], basePath }) {
  const location  = useLocation();
  const navigate  = useNavigate();
  const reducedMotion = useReducedMotion();

  /* expanded = showing moreTabs instead of mainTabs[1..] */
  const [expanded, setExpanded] = useState(false);

  const homePath = mainTabs[0]?.to;
  const onHome   = location.pathname === homePath;

  /* collapse when navigating away from a moreTabs route */
  const moreRoutes = moreTabs.map(t => t.to);
  useEffect(() => {
    if (expanded && !moreRoutes.some(r => location.pathname.startsWith(r))) {
      setExpanded(false);
    }
  }, [location.pathname]);

  /* click outside to collapse */
  const barRef = useRef(null);
  useEffect(() => {
    if (!expanded) return;
    function handler(e) {
      if (barRef.current && !barRef.current.contains(e.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [expanded]);

  /* which tabs are active */
  function isActive(tab) {
    if (tab.end) return location.pathname === tab.to;
    return location.pathname.startsWith(tab.to);
  }

  /* collapsed view: home + mainTabs[1..] */
  const collapsedTabs = mainTabs;
  /* expanded view: home + moreTabs */
  const expandedTabs  = [mainTabs[0], ...moreTabs];

  /* animation variants */
  const fadeLeft = reducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: -12 },
        animate: { opacity: 1, x: 0, transition: ITEM_SPRING },
        exit:    { opacity: 0, x: -12, transition: { duration: 0.15 } },
      };

  const slideRight = (i) => reducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { delay: i * 0.04 } }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: 40 },
        animate: { opacity: 1, x: 0, transition: { ...ITEM_SPRING, delay: i * 0.04 } },
        exit:    { opacity: 0, x: 40, transition: { duration: 0.15 } },
      };

  const tabs = expanded ? expandedTabs : collapsedTabs;

  return (
    <div className="lg:hidden" style={{
      position: 'fixed', left: 0, right: 0, bottom: 0,
      zIndex: 999, pointerEvents: 'none',
    }}>
      {/* scrim gradient */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        height: 112,
        background: 'linear-gradient(to top, rgba(0,0,0,0.52) 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />

      {/* bar */}
      <div
        ref={barRef}
        style={{
          position: 'relative',
          margin: '0 12px',
          marginBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          borderRadius: 999,
          padding: 6,
          overflow: 'hidden',
          pointerEvents: 'auto',
          ...BAR_STYLE,
        }}
      >
        {/* top shine */}
        <span style={{
          position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
          background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)',
          pointerEvents: 'none', zIndex: 2,
        }} />

        <LayoutGroup>
          <motion.div
            layout
            transition={reducedMotion ? { duration: 0.15 } : EXPAND_SPRING}
            style={{ display: 'flex', alignItems: 'center', gap: 2 }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {tabs.map((tab, i) => {
                const isHome = tab.to === homePath;
                const active = isActive(tab);

                /* home tab: toggle expand on re-tap when already on home */
                function handleTap() {
                  if (isHome) {
                    if (onHome) {
                      setExpanded(e => !e);
                    } else {
                      setExpanded(false);
                      navigate(tab.to);
                    }
                    return;
                  }
                  if (expanded) setExpanded(false);
                  navigate(tab.to);
                }

                /* choose animation variant */
                let motionProps;
                if (isHome) {
                  /* home never animates out */
                  motionProps = { key: 'home' };
                } else if (!expanded && i > 0) {
                  /* collapsed tabs: fade-left on exit */
                  motionProps = { key: tab.to, ...fadeLeft };
                } else {
                  /* expanded tabs: slide-right in, staggered */
                  motionProps = { key: tab.to, ...slideRight(i - 1) };
                }

                return (
                  <motion.div
                    {...motionProps}
                    layout
                    style={{ flex: isHome ? '0 0 auto' : '1 1 0', minWidth: 0 }}
                    transition={reducedMotion ? { duration: 0.15 } : ITEM_SPRING}
                  >
                    <GlassTab
                      tab={tab}
                      isActive={active}
                      isHome={isHome}
                      expanded={expanded}
                      onTap={handleTap}
                      reducedMotion={reducedMotion}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
}
