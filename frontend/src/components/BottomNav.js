import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';

/* ── one-time badge styles ── */
if (!document.getElementById('bnav-s')) {
  const s = document.createElement('style');
  s.id = 'bnav-s';
  s.textContent = `
    @keyframes bdgPop  { 0%{transform:scale(0) rotate(-20deg)} 65%{transform:scale(1.3) rotate(5deg)} 100%{transform:scale(1) rotate(0)} }
    @keyframes bdgPulse{ 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.6)} 50%{box-shadow:0 0 0 5px rgba(239,68,68,0)} }
    .bdg { animation: bdgPop .28s cubic-bezier(.34,1.56,.64,1) forwards; }
    .bdg-p { animation: bdgPulse 2s ease-in-out infinite; }
  `;
  document.head.appendChild(s);
}

/* ── constants ── */
const AMBER   = '#f5a623';
const SPRING  = { type: 'spring', stiffness: 420, damping: 34 };
const FSPRING = { type: 'spring', stiffness: 360, damping: 28 };

const BAR = {
  background: 'rgba(30,36,50,0.82)',
  backdropFilter: 'blur(32px) saturate(160%)',
  WebkitBackdropFilter: 'blur(32px) saturate(160%)',
  border: '1px solid rgba(255,255,255,0.10)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)',
};

const DIAL_GLASS = {
  background: 'rgba(22,28,44,0.88)',
  backdropFilter: 'blur(40px) saturate(180%)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%)',
  border: '1px solid rgba(255,255,255,0.13)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
};

/* ── badge dot ── */
function Dot() {
  return (
    <span className="bdg bdg-p" style={{
      position: 'absolute', top: 0, right: -2,
      width: 7, height: 7, borderRadius: '50%',
      background: '#ef4444', border: '1.5px solid rgba(10,14,28,.95)',
      display: 'block', zIndex: 10,
    }} />
  );
}

/* ── single bar tab ── */
function Tab({ tab, active, rm }) {
  const Icon = tab.icon;
  const navigate = useNavigate();
  return (
    <motion.button
      layout
      whileTap={{ scale: rm ? 1 : 0.88 }}
      transition={SPRING}
      onClick={() => navigate(tab.to)}
      style={{
        flex: '1 1 0', minWidth: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 3, padding: '8px 4px 7px',
        background: 'none', border: 'none', cursor: 'pointer',
        position: 'relative', borderRadius: 16,
        WebkitTapHighlightColor: 'transparent', userSelect: 'none',
      }}
    >
      {/* amber sliding pill */}
      {active && (
        <motion.span
          layoutId="amber-pill"
          transition={rm ? { duration: 0.15 } : SPRING}
          style={{
            position: 'absolute', inset: 0, borderRadius: 16,
            background: 'rgba(245,166,35,0.15)',
            border: '1px solid rgba(245,166,35,0.28)',
            boxShadow: '0 0 12px rgba(245,166,35,0.12)',
            zIndex: 0,
          }}
        />
      )}
      <span style={{ position: 'relative', zIndex: 1 }}>
        <Icon
          size={22} strokeWidth={active ? 2.1 : 1.8}
          style={{
            color: active ? AMBER : 'rgba(148,163,184,0.7)',
            filter: active ? `drop-shadow(0 0 6px ${AMBER}88)` : 'none',
            transition: 'color .18s, filter .18s', display: 'block',
          }}
        />
        {tab.badge && <Dot />}
      </span>
      <span style={{
        position: 'relative', zIndex: 1,
        fontSize: 11, fontWeight: active ? 700 : 500,
        letterSpacing: 0.15, lineHeight: 1, whiteSpace: 'nowrap',
        color: active ? AMBER : 'rgba(148,163,184,0.6)',
        transition: 'color .18s',
      }}>
        {tab.label}
      </span>
    </motion.button>
  );
}

/* ── speed-dial item (floats above bar) ── */
function DialItem({ tab, i, total, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const Icon = tab.icon;
  const active = tab.end
    ? location.pathname === tab.to
    : location.pathname.startsWith(tab.to);

  function go(e) {
    e.preventDefault();
    onClose();
    navigate(tab.to);
  }

  return (
    <motion.a
      href={tab.to}
      onClick={go}
      initial={{ opacity: 0, y: 18, scale: 0.82 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { ...FSPRING, delay: (total - 1 - i) * 0.045 } }}
      exit={{ opacity: 0, y: 14, scale: 0.86, transition: { duration: 0.14, delay: i * 0.03 } }}
      whileTap={{ scale: 0.91 }}
      style={{
        ...DIAL_GLASS,
        display: 'flex', alignItems: 'center', gap: 10,
        borderRadius: 50, paddingLeft: 14, paddingRight: 5, paddingTop: 5, paddingBottom: 5,
        textDecoration: 'none', cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        ...(active ? { borderColor: `${AMBER}44`, boxShadow: `0 0 0 1px ${AMBER}22, 0 8px 28px rgba(0,0,0,.5)` } : {}),
      }}
    >
      <span style={{
        fontSize: 13, fontWeight: active ? 700 : 500,
        color: active ? AMBER : 'rgba(220,228,240,0.92)',
        whiteSpace: 'nowrap', letterSpacing: 0.1,
      }}>
        {tab.label}
      </span>
      <span style={{
        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? 'rgba(245,166,35,0.18)' : 'rgba(255,255,255,0.07)',
        border: `1px solid ${active ? 'rgba(245,166,35,0.35)' : 'rgba(255,255,255,0.10)'}`,
        position: 'relative',
      }}>
        <Icon size={17} strokeWidth={active ? 2.1 : 1.8}
          style={{ color: active ? AMBER : 'rgba(200,210,225,0.85)' }} />
        {tab.badge && <Dot />}
      </span>
    </motion.a>
  );
}

/* ── main export ── */
export default function BottomNav({ mainTabs, moreTabs = [] }) {
  const location = useLocation();
  const rm = useReducedMotion();
  const [dialOpen, setDialOpen] = useState(false);
  const barRef = useRef(null);
  const hasMore = moreTabs.length > 0;

  /* close dial on route change */
  useEffect(() => { setDialOpen(false); }, [location.pathname]);

  /* close on outside tap */
  useEffect(() => {
    if (!dialOpen) return;
    const h = (e) => { if (barRef.current && !barRef.current.contains(e.target)) setDialOpen(false); };
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [dialOpen]);

  function isActive(tab) {
    return tab.end ? location.pathname === tab.to : location.pathname.startsWith(tab.to);
  }

  /* always show exactly mainTabs + More button */
  const visibleTabs = mainTabs;

  return (
    <div className="lg:hidden" style={{
      position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 999,
      pointerEvents: 'none',
    }}>
      {/* scrim */}
      <div style={{
        position: 'absolute', inset: 0, height: 120,
        bottom: 0, top: 'auto',
        background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />

      {/* backdrop when dial open */}
      <AnimatePresence>
        {dialOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDialOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 997,
              background: 'rgba(0,0,0,0.58)',
              backdropFilter: 'blur(6px) brightness(0.72)',
              WebkitBackdropFilter: 'blur(6px) brightness(0.72)',
              pointerEvents: 'auto',
            }}
          />
        )}
      </AnimatePresence>

      {/* speed-dial items — anchored above the More button (right side) */}
      <AnimatePresence>
        {dialOpen && (
          <div style={{
            position: 'fixed',
            right: 16,
            bottom: `calc(76px + env(safe-area-inset-bottom, 0px))`,
            zIndex: 998,
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 9,
            pointerEvents: 'auto',
          }}>
            {moreTabs.map((tab, i) => (
              <DialItem
                key={tab.to}
                tab={tab}
                i={i}
                total={moreTabs.length}
                onClose={() => setDialOpen(false)}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* bar */}
      <div
        ref={barRef}
        style={{
          position: 'relative',
          margin: '0 12px',
          marginBottom: `calc(12px + env(safe-area-inset-bottom, 0px))`,
          borderRadius: 24,
          padding: 6,
          pointerEvents: 'auto',
          zIndex: 999,
          ...BAR,
        }}
      >
        {/* top shine */}
        <span style={{
          position: 'absolute', top: 0, left: '12%', right: '12%', height: 1,
          background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)',
          pointerEvents: 'none', zIndex: 2,
        }} />

        <LayoutGroup>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 2 }}>
            {visibleTabs.map(tab => (
              <Tab
                key={tab.to}
                tab={tab}
                active={isActive(tab)}
                rm={rm}
              />
            ))}

            {/* More / Close button */}
            {hasMore && (
              <motion.button
                layout
                whileTap={{ scale: rm ? 1 : 0.88 }}
                transition={SPRING}
                onClick={() => setDialOpen(d => !d)}
                style={{
                  flex: '1 1 0', minWidth: 0,
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  gap: 3, padding: '8px 4px 7px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  position: 'relative', borderRadius: 16,
                  WebkitTapHighlightColor: 'transparent', userSelect: 'none',
                }}
              >
                {dialOpen && (
                  <motion.span
                    layoutId="amber-pill"
                    transition={rm ? { duration: 0.15 } : SPRING}
                    style={{
                      position: 'absolute', inset: 0, borderRadius: 16,
                      background: 'rgba(245,166,35,0.15)',
                      border: '1px solid rgba(245,166,35,0.28)',
                      boxShadow: '0 0 12px rgba(245,166,35,0.12)',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>
                  <AnimatePresence mode="wait" initial={false}>
                    {dialOpen
                      ? <motion.span key="x"
                          initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                          animate={{ rotate: 0, opacity: 1, scale: 1 }}
                          exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.18 }}
                          style={{ display: 'flex' }}>
                          <X size={22} strokeWidth={2.2}
                            style={{ color: AMBER, filter: `drop-shadow(0 0 6px ${AMBER}88)` }} />
                        </motion.span>
                      : <motion.span key="dots"
                          initial={{ rotate: 90, opacity: 0, scale: 0.7 }}
                          animate={{ rotate: 0, opacity: 1, scale: 1 }}
                          exit={{ rotate: -90, opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.18 }}
                          style={{ display: 'flex' }}>
                          <MoreHorizontal size={22} strokeWidth={1.8}
                            style={{ color: 'rgba(148,163,184,0.7)', transition: 'color .18s' }} />
                        </motion.span>
                    }
                  </AnimatePresence>
                </span>
                <span style={{
                  position: 'relative', zIndex: 1,
                  fontSize: 11, fontWeight: dialOpen ? 700 : 500,
                  letterSpacing: 0.15, lineHeight: 1,
                  color: dialOpen ? AMBER : 'rgba(148,163,184,0.6)',
                  transition: 'color .18s',
                }}>
                  {dialOpen ? 'Close' : 'More'}
                </span>
              </motion.button>
            )}
          </div>
        </LayoutGroup>
      </div>
    </div>
  );
}
