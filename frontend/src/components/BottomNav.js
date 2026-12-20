import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';

/* ── one-time CSS ── */
if (!document.getElementById('bnav-s')) {
  const s = document.createElement('style');
  s.id = 'bnav-s';
  s.textContent = `
    @keyframes bdgPop   { 0%{transform:scale(0) rotate(-20deg)} 65%{transform:scale(1.3) rotate(5deg)} 100%{transform:scale(1)} }
    @keyframes bdgPulse { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.6)} 50%{box-shadow:0 0 0 5px rgba(239,68,68,0)} }
    @keyframes ripple   { 0%{transform:scale(0.4);opacity:0.7} 100%{transform:scale(2.2);opacity:0} }
    .bdg   { animation: bdgPop   .28s cubic-bezier(.34,1.56,.64,1) forwards; }
    .bdg-p { animation: bdgPulse 2s ease-in-out infinite; }
    .ripple-ring {
      position:absolute; inset:0; border-radius:999px;
      background:rgba(255,255,255,0.25);
      animation: ripple 0.45s cubic-bezier(0.22,1,0.36,1) forwards;
      pointer-events:none; z-index:0;
    }
  `;
  document.head.appendChild(s);
}

/* ── springs ── */
const PILL_SPRING = { type:'spring', stiffness:400, damping:32 };
const ITEM_SPRING = { type:'spring', stiffness:380, damping:30 };
const DIAL_SPRING = { type:'spring', stiffness:360, damping:26 };
const BAR_SPRING  = { type:'spring', stiffness:340, damping:32 };

/* ── glass tokens ── */
const BAR_GLASS = {
  background: 'rgba(255,255,255,0.10)',
  backdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.18)',
  border: '1px solid rgba(255,255,255,0.20)',
  boxShadow:
    '0 8px 32px rgba(0,0,0,0.38),' +
    'inset 0 1.5px 0 rgba(255,255,255,0.32),' +
    'inset 0 -1px 0 rgba(0,0,0,0.12),' +
    'inset 0 0 0 0.5px rgba(255,255,255,0.08)',
};

const DIAL_GLASS = {
  backdropFilter: 'blur(44px) saturate(190%) brightness(1.15)',
  WebkitBackdropFilter: 'blur(44px) saturate(190%) brightness(1.15)',
  boxShadow:
    '0 8px 28px rgba(0,0,0,0.42),' +
    'inset 0 1px 0 rgba(255,255,255,0.28),' +
    'inset 0 -1px 0 rgba(0,0,0,0.10)',
};

/* active capsule style */
const CAPSULE_STYLE = {
  position:'absolute', inset:0, borderRadius:999,
  background:'rgba(255,255,255,0.22)',
  border:'1px solid rgba(255,255,255,0.30)',
  boxShadow:
    'inset 0 1.5px 0 rgba(255,255,255,0.40),' +
    'inset 0 -1px 0 rgba(0,0,0,0.10),' +
    '0 2px 12px rgba(0,0,0,0.22)',
  zIndex:0,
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

/* ── active capsule with ripple on first mount ── */
function ActiveCapsule({ rm }) {
  const [showRipple, setShowRipple] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowRipple(false), 460);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      {showRipple && !rm && <span className="ripple-ring" />}
      <motion.span
        layoutId="glass-pill"
        style={CAPSULE_STYLE}
        transition={rm ? { duration:0.15 } : PILL_SPRING}
      />
    </>
  );
}

/* ── regular tab (non-home) ── */
function Tab({ tab, active, rm, onClick }) {
  const Icon = tab.icon;
  return (
    <motion.button
      layout
      whileTap={{ scale: rm ? 1 : 0.88 }}
      transition={ITEM_SPRING}
      onClick={onClick}
      style={{
        flex:'1 1 0', minWidth:0,
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:3, padding:'9px 4px 8px',
        background:'none', border:'none', cursor:'pointer',
        position:'relative', borderRadius:999,
        WebkitTapHighlightColor:'transparent', userSelect:'none',
      }}
    >
      {active && <ActiveCapsule rm={rm} />}
      <span style={{ position:'relative', zIndex:1 }}>
        <Icon
          size={21} strokeWidth={active ? 2.1 : 1.8}
          style={{
            color: active ? '#ffffff' : 'rgba(255,255,255,0.52)',
            filter: active ? 'drop-shadow(0 0 6px rgba(255,255,255,0.6))' : 'none',
            transition:'color .18s, filter .18s', display:'block',
          }}
        />
        {tab.badge && <Dot />}
      </span>
      <span style={{
        position:'relative', zIndex:1,
        fontSize:10, fontWeight: active ? 700 : 500,
        letterSpacing:0.2, lineHeight:1, whiteSpace:'nowrap',
        color: active ? '#ffffff' : 'rgba(255,255,255,0.48)',
        transition:'color .18s',
      }}>
        {tab.label}
      </span>
    </motion.button>
  );
}

/* ── Home circle button (bottom-left anchor) ── */
function HomeButton({ tab, active, expanded, rm, onClick }) {
  const Icon = tab.icon;
  const SIZE = 56;
  return (
    <motion.button
      layout
      whileTap={{ scale: rm ? 1 : 0.88 }}
      transition={ITEM_SPRING}
      onClick={onClick}
      style={{
        flexShrink:0,
        width:SIZE, height:SIZE,
        borderRadius:'50%',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:2,
        background:'none', border:'none', cursor:'pointer',
        position:'relative',
        WebkitTapHighlightColor:'transparent', userSelect:'none',
      }}
    >
      {/* active or expanded glow ring */}
      {(active || expanded) && <ActiveCapsule rm={rm} />}

      <span style={{ position:'relative', zIndex:1 }}>
        <Icon
          size={22} strokeWidth={active ? 2.2 : expanded ? 2.0 : 1.8}
          style={{
            color: (active || expanded) ? '#ffffff' : 'rgba(255,255,255,0.52)',
            filter: (active || expanded) ? 'drop-shadow(0 0 7px rgba(255,255,255,0.65))' : 'none',
            transition:'color .18s, filter .18s', display:'block',
          }}
        />
        {tab.badge && <Dot />}
      </span>
      <span style={{
        position:'relative', zIndex:1,
        fontSize:10, fontWeight: (active || expanded) ? 700 : 500,
        letterSpacing:0.2, lineHeight:1,
        color: (active || expanded) ? '#ffffff' : 'rgba(255,255,255,0.48)',
        transition:'color .18s',
      }}>
        {tab.label}
      </span>
    </motion.button>
  );
}

/* ── speed-dial pill ── */
function DialItem({ tab, i, total, rm, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const Icon = tab.icon;
  const active = tab.end
    ? location.pathname === tab.to
    : location.pathname.startsWith(tab.to);

  return (
    <motion.button
      onClick={() => { onClose(); navigate(tab.to); }}
      initial={{ opacity:0, y:14, scale:0.84 }}
      animate={{ opacity:1, y:0, scale:1,
        transition:{ ...DIAL_SPRING, delay: rm ? 0 : (total - 1 - i) * 0.05 } }}
      exit={{ opacity:0, y:10, scale:0.88,
        transition:{ duration:0.13, ease:'easeIn', delay: rm ? 0 : i * 0.03 } }}
      whileTap={{ scale: rm ? 1 : 0.92 }}
      style={{
        ...DIAL_GLASS,
        display:'flex', alignItems:'center', gap:10,
        borderRadius:999,
        paddingLeft:14, paddingRight:5, paddingTop:5, paddingBottom:5,
        background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.11)',
        border: active ? '1px solid rgba(255,255,255,0.38)' : '1px solid rgba(255,255,255,0.20)',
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
        background: active ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.09)',
        border:`1px solid ${active ? 'rgba(255,255,255,0.36)' : 'rgba(255,255,255,0.14)'}`,
        position:'relative',
      }}>
        <Icon size={17} strokeWidth={active ? 2.1 : 1.8}
          style={{ color: active ? '#ffffff' : 'rgba(255,255,255,0.72)' }} />
        {tab.badge && <Dot />}
      </span>
    </motion.button>
  );
}

/* ── main export ── */
export default function BottomNav({ mainTabs, moreTabs = [] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const rm       = useReducedMotion();
  const barRef   = useRef(null);

  const [expanded, setExpanded] = useState(false);
  const [dialOpen, setDialOpen] = useState(false);

  const homePath = mainTabs[0]?.to;
  const hasMore  = moreTabs.length > 0;

  /* collapse on route change */
  useEffect(() => {
    setDialOpen(false);
    setExpanded(false);
  }, [location.pathname]);

  /* outside tap: close dial → then collapse */
  useEffect(() => {
    if (!expanded && !dialOpen) return;
    function h(e) {
      if (barRef.current && !barRef.current.contains(e.target)) {
        if (dialOpen) { setDialOpen(false); return; }
        setExpanded(false);
      }
    }
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [expanded, dialOpen]);

  function isActive(tab) {
    return tab.end
      ? location.pathname === tab.to
      : location.pathname.startsWith(tab.to);
  }

  function handleHome() {
    if (!expanded) {
      setExpanded(true);
    } else {
      navigate(homePath);
      setExpanded(false);
      setDialOpen(false);
    }
  }

  function handleTab(tab) {
    navigate(tab.to);
    setExpanded(false);
    setDialOpen(false);
  }

  /* stagger variants for tabs sliding in from right */
  const tabVariants = (i) => rm
    ? { initial:{ opacity:0 }, animate:{ opacity:1 }, exit:{ opacity:0 } }
    : {
        initial: { opacity:0, x:24, scale:0.90 },
        animate: { opacity:1, x:0,  scale:1,
          transition:{ ...ITEM_SPRING, delay: i * 0.048 } },
        exit:    { opacity:0, x:18, scale:0.92,
          transition:{ duration:0.13, ease:'easeIn', delay:(mainTabs.length - 2 - i) * 0.025 } },
      };

  const moreVariants = rm
    ? { initial:{ opacity:0 }, animate:{ opacity:1 }, exit:{ opacity:0 } }
    : {
        initial: { opacity:0, x:24, scale:0.90 },
        animate: { opacity:1, x:0,  scale:1,
          transition:{ ...ITEM_SPRING, delay: (mainTabs.length - 1) * 0.048 } },
        exit:    { opacity:0, x:18, scale:0.92,
          transition:{ duration:0.13, ease:'easeIn' } },
      };

  const SAFE_BOTTOM = 'calc(12px + env(safe-area-inset-bottom, 0px))';

  return (
    <div className="lg:hidden" style={{
      position:'fixed', left:0, right:0, bottom:0,
      zIndex:999, pointerEvents:'none',
    }}>
      {/* scrim */}
      <div style={{
        position:'absolute', left:0, right:0, bottom:0, height:130,
        background:'linear-gradient(to top, rgba(0,0,0,0.48) 0%, transparent 100%)',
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
              background:'rgba(0,0,0,0.52)',
              backdropFilter:'blur(7px) brightness(0.68)',
              WebkitBackdropFilter:'blur(7px) brightness(0.68)',
              pointerEvents:'auto',
            }}
          />
        )}
      </AnimatePresence>

      {/* speed-dial — anchored above More button, right side */}
      <AnimatePresence>
        {dialOpen && (
          <div style={{
            position:'fixed', right:16,
            bottom:`calc(80px + env(safe-area-inset-bottom, 0px))`,
            zIndex:998,
            display:'flex', flexDirection:'column',
            alignItems:'flex-end', gap:8,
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

      {/* ── bar wrapper: left-anchored so it grows rightward ── */}
      <div style={{
        position:'absolute',
        left:12, bottom:SAFE_BOTTOM,
        pointerEvents:'auto', zIndex:999,
      }}>
        <LayoutGroup>
          <motion.div
            ref={barRef}
            layout
            transition={rm ? { duration:0.18 } : BAR_SPRING}
            style={{
              display:'flex', alignItems:'center',
              gap:2, padding:6,
              borderRadius:999,
              overflow:'hidden',
              ...BAR_GLASS,
            }}
          >
            {/* top shine */}
            <span style={{
              position:'absolute', top:0, left:'10%', right:'10%', height:1,
              background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)',
              pointerEvents:'none', zIndex:2,
            }} />

            {/* Home — always visible, circular */}
            <HomeButton
              tab={mainTabs[0]}
              active={isActive(mainTabs[0])}
              expanded={expanded}
              rm={rm}
              onClick={handleHome}
            />

            {/* Tabs 1-N — slide in from right when expanded */}
            <AnimatePresence mode="popLayout" initial={false}>
              {expanded && mainTabs.slice(1).map((tab, i) => (
                <motion.div
                  key={tab.to}
                  layout
                  {...tabVariants(i)}
                  style={{ flex:'1 1 0', minWidth:52 }}
                >
                  <Tab
                    tab={tab}
                    active={isActive(tab)}
                    rm={rm}
                    onClick={() => handleTab(tab)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* More button — last, only when expanded + moreTabs exist */}
            <AnimatePresence mode="popLayout" initial={false}>
              {expanded && hasMore && (
                <motion.div
                  key="more"
                  layout
                  {...moreVariants}
                  style={{ flex:'1 1 0', minWidth:52 }}
                >
                  <motion.button
                    layout
                    whileTap={{ scale: rm ? 1 : 0.88 }}
                    transition={ITEM_SPRING}
                    onClick={() => setDialOpen(d => !d)}
                    style={{
                      width:'100%',
                      display:'flex', flexDirection:'column',
                      alignItems:'center', justifyContent:'center',
                      gap:3, padding:'9px 4px 8px',
                      background:'none', border:'none', cursor:'pointer',
                      position:'relative', borderRadius:999,
                      WebkitTapHighlightColor:'transparent', userSelect:'none',
                    }}
                  >
                    {dialOpen && <ActiveCapsule rm={rm} />}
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
                                style={{ color:'#fff',
                                  filter:'drop-shadow(0 0 6px rgba(255,255,255,0.6))' }} />
                            </motion.span>
                          : <motion.span key="dots"
                              initial={{ rotate:90,  opacity:0, scale:0.7 }}
                              animate={{ rotate:0,   opacity:1, scale:1 }}
                              exit={{   rotate:-90, opacity:0, scale:0.7 }}
                              transition={{ duration:0.18 }}
                              style={{ display:'flex' }}>
                              <MoreHorizontal size={21} strokeWidth={1.8}
                                style={{ color:'rgba(255,255,255,0.52)' }} />
                            </motion.span>
                        }
                      </AnimatePresence>
                    </span>
                    <span style={{
                      position:'relative', zIndex:1,
                      fontSize:10, fontWeight: dialOpen ? 700 : 500,
                      letterSpacing:0.2, lineHeight:1,
                      color: dialOpen ? '#ffffff' : 'rgba(255,255,255,0.48)',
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
