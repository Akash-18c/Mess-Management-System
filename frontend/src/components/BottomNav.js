import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';

/* ── badge CSS once ── */
if (!document.getElementById('bnav-s')) {
  const s = document.createElement('style');
  s.id = 'bnav-s';
  s.textContent = `
    @keyframes bdgPop   { 0%{transform:scale(0) rotate(-20deg)} 65%{transform:scale(1.3) rotate(5deg)} 100%{transform:scale(1)} }
    @keyframes bdgPulse { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.6)} 50%{box-shadow:0 0 0 5px rgba(239,68,68,0)} }
    .bdg   { animation: bdgPop   .28s cubic-bezier(.34,1.56,.64,1) forwards; }
    .bdg-p { animation: bdgPulse 2s ease-in-out infinite; }
  `;
  document.head.appendChild(s);
}

/* ── design tokens ── */
const PILL_SPRING  = { type:'spring', stiffness:400, damping:32 };
const ITEM_SPRING  = { type:'spring', stiffness:380, damping:30 };
const DIAL_SPRING  = { type:'spring', stiffness:360, damping:26 };

/* true iOS 26 liquid glass */
const BAR_GLASS = {
  background: 'rgba(255,255,255,0.10)',
  backdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  border: '1px solid rgba(255,255,255,0.20)',
  boxShadow:
    '0 8px 32px rgba(0,0,0,0.35),' +
    'inset 0 1.5px 0 rgba(255,255,255,0.30),' +
    'inset 0 -1px 0 rgba(0,0,0,0.12),' +
    'inset 0 0 0 0.5px rgba(255,255,255,0.08)',
};

const DIAL_GLASS = {
  background: 'rgba(255,255,255,0.12)',
  backdropFilter: 'blur(44px) saturate(190%) brightness(1.15)',
  WebkitBackdropFilter: 'blur(44px) saturate(190%) brightness(1.15)',
  border: '1px solid rgba(255,255,255,0.22)',
  boxShadow:
    '0 8px 28px rgba(0,0,0,0.40),' +
    'inset 0 1px 0 rgba(255,255,255,0.28),' +
    'inset 0 -1px 0 rgba(0,0,0,0.10)',
};

/* ── badge dot ── */
function Dot() {
  return (
    <span className="bdg bdg-p" style={{
      position:'absolute', top:0, right:-2,
      width:7, height:7, borderRadius:'50%',
      background:'#ef4444', border:'1.5px solid rgba(8,12,26,.95)',
      display:'block', zIndex:10,
    }} />
  );
}

/* ── glass capsule pill (active indicator) ── */
const CAPSULE = {
  position:'absolute', inset:0, borderRadius:999,
  background:'rgba(255,255,255,0.20)',
  border:'1px solid rgba(255,255,255,0.28)',
  boxShadow:
    'inset 0 1px 0 rgba(255,255,255,0.38),' +
    'inset 0 -1px 0 rgba(0,0,0,0.10),' +
    '0 2px 10px rgba(0,0,0,0.20)',
  zIndex:0,
};

/* ── single tab in the bar ── */
function Tab({ tab, active, rm, onClick }) {
  const Icon = tab.icon;
  return (
    <motion.button
      layout
      key={tab.to}
      whileTap={{ scale: rm ? 1 : 0.90 }}
      transition={ITEM_SPRING}
      onClick={onClick}
      style={{
        flex:'1 1 0', minWidth:0,
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:3, padding:'8px 6px 7px',
        background:'none', border:'none', cursor:'pointer',
        position:'relative', borderRadius:999,
        WebkitTapHighlightColor:'transparent', userSelect:'none',
      }}
    >
      {active && (
        <motion.span layoutId="glass-pill" style={CAPSULE}
          transition={rm ? { duration:0.15 } : PILL_SPRING} />
      )}
      <span style={{ position:'relative', zIndex:1 }}>
        <Icon size={21} strokeWidth={active ? 2.1 : 1.8}
          style={{
            color: active ? '#ffffff' : 'rgba(255,255,255,0.55)',
            filter: active ? 'drop-shadow(0 0 5px rgba(255,255,255,0.55))' : 'none',
            transition:'color .18s, filter .18s', display:'block',
          }} />
        {tab.badge && <Dot />}
      </span>
      <span style={{
        position:'relative', zIndex:1,
        fontSize:11, fontWeight: active ? 700 : 500,
        letterSpacing:0.15, lineHeight:1, whiteSpace:'nowrap',
        color: active ? '#ffffff' : 'rgba(255,255,255,0.52)',
        transition:'color .18s',
      }}>
        {tab.label}
      </span>
    </motion.button>
  );
}

/* ── speed-dial pill item ── */
function DialItem({ tab, i, total, rm, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const Icon = tab.icon;
  const active = tab.end
    ? location.pathname === tab.to
    : location.pathname.startsWith(tab.to);

  const delay = rm ? 0 : (total - 1 - i) * 0.048;
  const exitDelay = rm ? 0 : i * 0.028;

  return (
    <motion.button
      onClick={() => { onClose(); navigate(tab.to); }}
      initial={{ opacity:0, y:16, scale:0.84 }}
      animate={{ opacity:1, y:0, scale:1,
        transition:{ ...DIAL_SPRING, delay } }}
      exit={{ opacity:0, y:12, scale:0.88,
        transition:{ duration:0.14, ease:'easeIn', delay:exitDelay } }}
      whileTap={{ scale: rm ? 1 : 0.92 }}
      style={{
        ...DIAL_GLASS,
        display:'flex', alignItems:'center', gap:10,
        borderRadius:999, paddingLeft:14, paddingRight:5,
        paddingTop:5, paddingBottom:5,
        border: active
          ? '1px solid rgba(255,255,255,0.38)'
          : '1px solid rgba(255,255,255,0.22)',
        background: active
          ? 'rgba(255,255,255,0.22)'
          : 'rgba(255,255,255,0.12)',
        cursor:'pointer',
        WebkitTapHighlightColor:'transparent', userSelect:'none',
      }}
    >
      <span style={{
        fontSize:13, fontWeight: active ? 700 : 500,
        color: active ? '#ffffff' : 'rgba(255,255,255,0.85)',
        whiteSpace:'nowrap', letterSpacing:0.1,
      }}>
        {tab.label}
      </span>
      <span style={{
        width:36, height:36, borderRadius:'50%', flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'center',
        background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)',
        border:`1px solid ${active ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.14)'}`,
        position:'relative',
      }}>
        <Icon size={17} strokeWidth={active ? 2.1 : 1.8}
          style={{ color: active ? '#ffffff' : 'rgba(255,255,255,0.75)' }} />
        {tab.badge && <Dot />}
      </span>
    </motion.button>
  );
}

/* ── main ── */
export default function BottomNav({ mainTabs, moreTabs = [] }) {
  const location  = useLocation();
  const navigate  = useNavigate();
  const rm        = useReducedMotion();
  const barRef    = useRef(null);

  /* two independent states */
  const [expanded, setExpanded] = useState(false); // bar shows 4 tabs
  const [dialOpen, setDialOpen] = useState(false);  // speed-dial visible

  const homePath = mainTabs[0]?.to;
  const hasMore  = moreTabs.length > 0;

  /* ── collapse everything on route change ── */
  useEffect(() => {
    setDialOpen(false);
    setExpanded(false);
  }, [location.pathname]);

  /* ── tap outside: close dial first, then collapse bar ── */
  useEffect(() => {
    if (!expanded && !dialOpen) return;
    function handler(e) {
      if (barRef.current && !barRef.current.contains(e.target)) {
        if (dialOpen) { setDialOpen(false); return; }
        setExpanded(false);
      }
    }
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [expanded, dialOpen]);

  function isActive(tab) {
    return tab.end
      ? location.pathname === tab.to
      : location.pathname.startsWith(tab.to);
  }

  /* ── tab click handlers ── */
  function handleHome() {
    if (!expanded) {
      setExpanded(true);
    } else {
      // already expanded — navigate home and collapse
      navigate(homePath);
      setExpanded(false);
      setDialOpen(false);
    }
  }

  function handleMainTab(tab) {
    navigate(tab.to);
    setExpanded(false);
    setDialOpen(false);
  }

  function handleMore() {
    setDialOpen(d => !d);
  }

  /* ── animation variants ── */
  const tabIn = (i) => rm
    ? { initial:{ opacity:0 }, animate:{ opacity:1 }, exit:{ opacity:0 } }
    : {
        initial: { opacity:0, x:28, scale:0.88 },
        animate: { opacity:1, x:0, scale:1,
          transition:{ ...ITEM_SPRING, delay: i * 0.045 } },
        exit:    { opacity:0, x:20, scale:0.90,
          transition:{ duration:0.14, ease:'easeIn', delay:(2 - i) * 0.03 } },
      };

  return (
    <div className="lg:hidden" style={{
      position:'fixed', left:0, right:0, bottom:0,
      zIndex:999, pointerEvents:'none',
    }}>
      {/* scrim */}
      <div style={{
        position:'absolute', left:0, right:0, bottom:0, height:120,
        background:'linear-gradient(to top, rgba(0,0,0,0.50) 0%, transparent 100%)',
        pointerEvents:'none',
      }} />

      {/* backdrop */}
      <AnimatePresence>
        {dialOpen && (
          <motion.div
            key="bd"
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            transition={{ duration:0.20 }}
            onClick={() => setDialOpen(false)}
            style={{
              position:'fixed', inset:0, zIndex:997,
              background:'rgba(0,0,0,0.55)',
              backdropFilter:'blur(7px) brightness(0.68)',
              WebkitBackdropFilter:'blur(7px) brightness(0.68)',
              pointerEvents:'auto',
            }}
          />
        )}
      </AnimatePresence>

      {/* speed-dial stack */}
      <AnimatePresence>
        {dialOpen && (
          <div style={{
            position:'fixed', right:16,
            bottom:`calc(78px + env(safe-area-inset-bottom, 0px))`,
            zIndex:998,
            display:'flex', flexDirection:'column',
            alignItems:'flex-end', gap:9,
            pointerEvents:'auto',
          }}>
            {moreTabs.map((tab, i) => (
              <DialItem
                key={tab.to} tab={tab} i={i}
                total={moreTabs.length} rm={rm}
                onClose={() => { setDialOpen(false); setExpanded(false); }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* ── the bar ── */}
      <div
        ref={barRef}
        style={{
          position:'relative',
          margin:'0 12px',
          marginBottom:`calc(12px + env(safe-area-inset-bottom, 0px))`,
          borderRadius:999,
          padding:6,
          pointerEvents:'auto',
          zIndex:999,
          overflow:'hidden',
          ...BAR_GLASS,
        }}
      >
        {/* top shine */}
        <span style={{
          position:'absolute', top:0, left:'15%', right:'15%', height:1,
          background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)',
          pointerEvents:'none', zIndex:2,
        }} />

        <LayoutGroup>
          <motion.div layout transition={rm ? { duration:0.18 } : ITEM_SPRING}
            style={{ display:'flex', alignItems:'stretch', gap:2 }}>

            {/* Home — always visible */}
            <Tab
              tab={mainTabs[0]}
              active={isActive(mainTabs[0])}
              rm={rm}
              onClick={handleHome}
            />

            {/* Tabs 1-3 — only when expanded */}
            <AnimatePresence mode="popLayout" initial={false}>
              {expanded && mainTabs.slice(1).map((tab, i) => (
                <motion.div
                  key={tab.to}
                  layout
                  {...tabIn(i)}
                  style={{ flex:'1 1 0', minWidth:0 }}
                >
                  <Tab
                    tab={tab}
                    active={isActive(tab)}
                    rm={rm}
                    onClick={() => handleMainTab(tab)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* More button — only when expanded and moreTabs exist */}
            <AnimatePresence mode="popLayout" initial={false}>
              {expanded && hasMore && (
                <motion.div
                  key="more-btn"
                  layout
                  {...(rm
                    ? { initial:{ opacity:0 }, animate:{ opacity:1 }, exit:{ opacity:0 } }
                    : {
                        initial:{ opacity:0, x:28, scale:0.88 },
                        animate:{ opacity:1, x:0, scale:1,
                          transition:{ ...ITEM_SPRING, delay: mainTabs.slice(1).length * 0.045 } },
                        exit:{ opacity:0, x:20, scale:0.90,
                          transition:{ duration:0.14, ease:'easeIn' } },
                      }
                  )}
                  style={{ flex:'1 1 0', minWidth:0 }}
                >
                  <motion.button
                    layout
                    whileTap={{ scale: rm ? 1 : 0.90 }}
                    transition={ITEM_SPRING}
                    onClick={handleMore}
                    style={{
                      width:'100%',
                      display:'flex', flexDirection:'column',
                      alignItems:'center', justifyContent:'center',
                      gap:3, padding:'8px 6px 7px',
                      background:'none', border:'none', cursor:'pointer',
                      position:'relative', borderRadius:999,
                      WebkitTapHighlightColor:'transparent', userSelect:'none',
                    }}
                  >
                    {dialOpen && (
                      <motion.span layoutId="glass-pill" style={CAPSULE}
                        transition={rm ? { duration:0.15 } : PILL_SPRING} />
                    )}
                    <span style={{ position:'relative', zIndex:1, display:'flex' }}>
                      <AnimatePresence mode="wait" initial={false}>
                        {dialOpen
                          ? <motion.span key="x"
                              initial={{ rotate:-90, opacity:0, scale:0.7 }}
                              animate={{ rotate:0,   opacity:1, scale:1 }}
                              exit={{   rotate:90,  opacity:0, scale:0.7 }}
                              transition={{ duration:0.18 }}
                              style={{ display:'flex' }}>
                              <X size={21} strokeWidth={2.2}
                                style={{ color:'#ffffff',
                                  filter:'drop-shadow(0 0 5px rgba(255,255,255,0.55))' }} />
                            </motion.span>
                          : <motion.span key="dots"
                              initial={{ rotate:90,  opacity:0, scale:0.7 }}
                              animate={{ rotate:0,   opacity:1, scale:1 }}
                              exit={{   rotate:-90, opacity:0, scale:0.7 }}
                              transition={{ duration:0.18 }}
                              style={{ display:'flex' }}>
                              <MoreHorizontal size={21} strokeWidth={1.8}
                                style={{ color:'rgba(255,255,255,0.55)',
                                  transition:'color .18s' }} />
                            </motion.span>
                        }
                      </AnimatePresence>
                    </span>
                    <span style={{
                      position:'relative', zIndex:1,
                      fontSize:11, fontWeight: dialOpen ? 700 : 500,
                      letterSpacing:0.15, lineHeight:1,
                      color: dialOpen ? '#ffffff' : 'rgba(255,255,255,0.52)',
                      transition:'color .18s',
                    }}>
                      {dialOpen ? 'Close' : 'More'}
                    </span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
}
