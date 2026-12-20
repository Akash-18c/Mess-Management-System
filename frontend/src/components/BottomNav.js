import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { MoreHorizontal, X } from 'lucide-react';

/* ─── inject keyframes once ─── */
if (!document.getElementById('bnav-style')) {
  const s = document.createElement('style');
  s.id = 'bnav-style';
  s.textContent = `
    @keyframes bnavIconPop {
      0%   { transform: scale(0.65) translateY(6px); opacity:0; }
      55%  { transform: scale(1.2)  translateY(-2px); opacity:1; }
      100% { transform: scale(1)   translateY(0);    opacity:1; }
    }
    @keyframes bnavLabelUp {
      0%   { opacity:0; transform:translateY(5px); }
      100% { opacity:1; transform:translateY(0); }
    }
    @keyframes bnavPillIn {
      0%   { transform:scaleX(0.3) scaleY(0.5); opacity:0; }
      55%  { transform:scaleX(1.06) scaleY(1.1); opacity:1; }
      100% { transform:scaleX(1) scaleY(1); opacity:1; }
    }
    @keyframes bnavBadgePop {
      0%   { transform:scale(0) rotate(-20deg); }
      65%  { transform:scale(1.35) rotate(6deg); }
      100% { transform:scale(1) rotate(0); }
    }
    @keyframes bnavDotPulse {
      0%,100% { box-shadow:0 0 0 0 rgba(239,68,68,0.65); }
      50%     { box-shadow:0 0 0 5px rgba(239,68,68,0); }
    }
    /* speed-dial item: spring up */
    @keyframes sdItemIn {
      0%   { opacity:0; transform:translateY(28px) scale(0.78); }
      58%  { transform:translateY(-4px) scale(1.03); }
      100% { opacity:1; transform:translateY(0) scale(1); }
    }
    @keyframes sdItemOut {
      0%   { opacity:1; transform:translateY(0) scale(1); }
      100% { opacity:0; transform:translateY(22px) scale(0.82); }
    }
    /* overlay */
    @keyframes bnavOvIn  { from{opacity:0} to{opacity:1} }
    @keyframes bnavOvOut { from{opacity:1} to{opacity:0} }
    /* More icon spin */
    @keyframes spinIn  { from{transform:rotate(-90deg) scale(0.7)} to{transform:rotate(0deg) scale(1)} }
    @keyframes spinOut { from{transform:rotate(0deg) scale(1)} to{transform:rotate(90deg) scale(0.7)} }

    .bnav-icon-pop   { animation: bnavIconPop 0.38s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-label-up   { animation: bnavLabelUp 0.26s ease forwards; }
    .bnav-pill-in    { animation: bnavPillIn  0.32s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-badge-pop  { animation: bnavBadgePop 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .bnav-dot-pulse  { animation: bnavDotPulse 2s ease-in-out infinite; }
    .bnav-ov-in      { animation: bnavOvIn  0.22s ease forwards; }
    .bnav-ov-out     { animation: bnavOvOut 0.22s ease forwards; }
    .sd-item-in      { animation: sdItemIn  0.4s cubic-bezier(0.34,1.56,0.64,1) both; }
    .sd-item-out     { animation: sdItemOut 0.18s ease both; }
    .more-spin-in    { animation: spinIn  0.28s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    .more-spin-out   { animation: spinOut 0.2s ease forwards; }

    .bnav-tab { -webkit-tap-highlight-color:transparent; user-select:none; }
    .bnav-tab:active { transform:scale(0.88); }
    .sd-pill:active  { transform:scale(0.93) !important; }
  `;
  document.head.appendChild(s);
}

/* ─── glass constants ─── */
const NAV_GLASS = {
  background: 'rgba(12,16,30,0.75)',
  backdropFilter: 'blur(52px) saturate(210%) brightness(1.12)',
  WebkitBackdropFilter: 'blur(52px) saturate(210%) brightness(1.12)',
  border: '1px solid rgba(255,255,255,0.13)',
  boxShadow:
    '0 -1px 0 rgba(255,255,255,0.08),' +
    '0 8px 40px rgba(0,0,0,0.65),' +
    '0 2px 8px rgba(0,0,0,0.4),' +
    'inset 0 1.5px 0 rgba(255,255,255,0.22),' +
    'inset 0 -1px 0 rgba(0,0,0,0.35),' +
    'inset 0 0 0 0.5px rgba(255,255,255,0.07)',
};

const PILL_GLASS = {
  background: 'rgba(18,24,42,0.72)',
  backdropFilter: 'blur(40px) saturate(180%) brightness(1.08)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%) brightness(1.08)',
  border: '1px solid rgba(255,255,255,0.14)',
  boxShadow:
    '0 4px 24px rgba(0,0,0,0.55),' +
    '0 1px 0 rgba(255,255,255,0.12) inset,' +
    '0 -1px 0 rgba(0,0,0,0.3) inset',
};

/* ─── Badge dot ─── */
function BadgeDot() {
  return (
    <span className="bnav-badge-pop bnav-dot-pulse" style={{
      position:'absolute', top:0, right:-1,
      width:8, height:8, borderRadius:'50%',
      background:'#ef4444', border:'1.5px solid rgba(10,14,28,0.95)',
      display:'block', zIndex:10,
    }} />
  );
}

/* ─── Regular nav tab ─── */
function Tab({ to, end, icon: Icon, label, badge, accentColor, activeBg }) {
  const wasActive = useRef(false);
  return (
    <NavLink to={to} end={end} className="bnav-tab"
      style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center',
               justifyContent:'center', gap:2, padding:'8px 3px 7px',
               textDecoration:'none', position:'relative', minWidth:0,
               transition:'transform 0.15s cubic-bezier(0.34,1.56,0.64,1)' }}
    >
      {({ isActive }) => {
        const fresh = isActive && !wasActive.current;
        wasActive.current = isActive;
        return (
          <>
            {isActive && (
              <span className="bnav-pill-in" style={{
                position:'absolute', top:5, left:'10%', right:'10%', bottom:5,
                borderRadius:13, background:activeBg, zIndex:0,
              }} />
            )}
            <span className={fresh ? 'bnav-icon-pop' : ''}
              style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Icon size={21} strokeWidth={isActive ? 2.3 : 1.7}
                style={{
                  color: isActive ? accentColor : 'rgba(148,163,184,0.68)',
                  filter: isActive ? `drop-shadow(0 0 8px ${accentColor}aa)` : 'none',
                  transition:'color 0.2s, filter 0.2s',
                }} />
              {badge && <BadgeDot />}
            </span>
            <span className={fresh ? 'bnav-label-up' : ''}
              style={{
                position:'relative', zIndex:1,
                fontSize:10, fontWeight: isActive ? 700 : 500, letterSpacing:0.2,
                color: isActive ? accentColor : 'rgba(148,163,184,0.58)',
                transition:'color 0.2s', lineHeight:1, whiteSpace:'nowrap',
              }}>
              {label}
            </span>
          </>
        );
      }}
    </NavLink>
  );
}

/* ─── Speed-dial pill item ─── */
function SpeedDialItem({ to, end, icon: Icon, iconColor, iconBg, label, badge, closing, delay, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = end ? location.pathname === to : location.pathname.startsWith(to);

  function handleClick(e) {
    e.preventDefault();
    onClose();
    setTimeout(() => navigate(to), 160);
  }

  return (
    <a
      href={to}
      onClick={handleClick}
      className={`sd-pill ${closing ? 'sd-item-out' : 'sd-item-in'}`}
      style={{
        ...PILL_GLASS,
        display:'flex', alignItems:'center', gap:10,
        borderRadius:50, paddingLeft:16, paddingRight:5, paddingTop:5, paddingBottom:5,
        textDecoration:'none', cursor:'pointer',
        animationDelay: `${delay}ms`,
        outline:'none',
        /* active route: accent border */
        ...(isActive ? { borderColor: `${iconColor}55`, boxShadow: `0 0 0 1px ${iconColor}33, 0 4px 24px rgba(0,0,0,0.55)` } : {}),
      }}
    >
      {/* label */}
      <span style={{
        fontSize:13, fontWeight: isActive ? 700 : 500,
        color: isActive ? iconColor : 'rgba(226,232,240,0.92)',
        whiteSpace:'nowrap', letterSpacing:0.1,
      }}>
        {label}
      </span>
      {/* icon chip */}
      <span style={{
        width:36, height:36, borderRadius:'50%', flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'center',
        background: isActive ? iconBg : 'rgba(255,255,255,0.08)',
        border:`1px solid ${isActive ? `${iconColor}44` : 'rgba(255,255,255,0.1)'}`,
        position:'relative',
      }}>
        <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8}
          style={{ color: isActive ? iconColor : 'rgba(203,213,225,0.85)',
                   filter: isActive ? `drop-shadow(0 0 5px ${iconColor}99)` : 'none' }} />
        {badge && <BadgeDot />}
      </span>
    </a>
  );
}

/* ─── Main BottomNav ─── */
export default function BottomNav({ tabs, accentColor = '#f5a623' }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const location = useLocation();
  const activeBg = `${accentColor}1e`;

  const MAX = 5;
  const mainTabs  = tabs.length <= MAX ? tabs : tabs.slice(0, MAX - 1);
  const moreTabs  = tabs.length >  MAX ? tabs.slice(MAX - 1) : [];
  const hasMore   = moreTabs.length > 0;
  const moreActive = moreTabs.some(t =>
    t.end ? location.pathname === t.to : location.pathname.startsWith(t.to)
  );

  /* close on route change */
  useEffect(() => { if (open) doClose(); }, [location.pathname]);

  function doClose() {
    if (!open) return;
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 220);
  }
  function toggle() { open ? doClose() : setOpen(true); }

  /* stagger: bottom item first (reverse order) */
  const dialItems = [...moreTabs].reverse();

  return (
    <>
      {/* ── Backdrop ── */}
      {(open || closing) && (
        <div
          className={closing ? 'bnav-ov-out' : 'bnav-ov-in'}
          onClick={doClose}
          style={{
            position:'fixed', inset:0, zIndex:996,
            background:'rgba(0,0,0,0.62)',
            backdropFilter:'blur(8px) brightness(0.7)',
            WebkitBackdropFilter:'blur(8px) brightness(0.7)',
          }}
        />
      )}

      {/* ── Speed-dial pills ── */}
      {(open || closing) && (
        <div className="lg:hidden" style={{
          position:'fixed', right:16,
          bottom:`calc(${64 + 10 + 8}px + env(safe-area-inset-bottom, 0px))`,
          zIndex:997,
          display:'flex', flexDirection:'column', alignItems:'flex-end', gap:10,
        }}>
          {dialItems.map((t, i) => (
            <SpeedDialItem
              key={t.to}
              {...t}
              iconColor={t.iconColor || accentColor}
              iconBg={t.iconBg || `${accentColor}28`}
              closing={closing}
              delay={closing ? i * 30 : i * 55}
              onClose={doClose}
            />
          ))}
        </div>
      )}

      {/* ── Nav bar ── */}
      <nav className="lg:hidden" style={{
        position:'fixed', left:12, right:12,
        bottom:`calc(env(safe-area-inset-bottom, 0px) + 10px)`,
        zIndex:998, height:64,
        borderRadius:28,
        overflow:'hidden',
        ...NAV_GLASS,
        display:'flex', alignItems:'stretch',
      }}>
        {/* top shine */}
        <span style={{
          position:'absolute', top:0, left:'10%', right:'10%', height:1,
          background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)',
          pointerEvents:'none', zIndex:2,
        }} />

        {mainTabs.map(t => (
          <Tab key={t.to} {...t} accentColor={accentColor} activeBg={activeBg} />
        ))}

        {hasMore && (
          <button
            className="bnav-tab"
            onClick={toggle}
            style={{
              flex:1, display:'flex', flexDirection:'column', alignItems:'center',
              justifyContent:'center', gap:2, padding:'8px 3px 7px',
              background:'none', border:'none', cursor:'pointer',
              position:'relative', minWidth:0,
              transition:'transform 0.15s cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            {(open || moreActive) && (
              <span className="bnav-pill-in" style={{
                position:'absolute', top:5, left:'10%', right:'10%', bottom:5,
                borderRadius:13, background: open ? `${accentColor}28` : activeBg, zIndex:0,
              }} />
            )}
            <span style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
              {open
                ? <X key="x" className="more-spin-in" size={21} strokeWidth={2.3}
                    style={{ color:accentColor, filter:`drop-shadow(0 0 8px ${accentColor}aa)` }} />
                : <MoreHorizontal key="more" className="more-spin-out" size={21} strokeWidth={1.7}
                    style={{ color: moreActive ? accentColor : 'rgba(148,163,184,0.68)',
                             filter: moreActive ? `drop-shadow(0 0 8px ${accentColor}aa)` : 'none',
                             transition:'color 0.2s' }} />
              }
            </span>
            <span style={{
              position:'relative', zIndex:1,
              fontSize:10, fontWeight:(open || moreActive) ? 700 : 500, letterSpacing:0.2,
              color:(open || moreActive) ? accentColor : 'rgba(148,163,184,0.58)',
              transition:'color 0.2s', lineHeight:1,
            }}>
              {open ? 'Close' : 'More'}
            </span>
          </button>
        )}
      </nav>
    </>
  );
}
