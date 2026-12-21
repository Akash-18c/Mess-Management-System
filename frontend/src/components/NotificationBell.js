import React, { useEffect, useState, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { UtensilsCrossed, ShoppingCart, CreditCard, FileText, MessageSquare, Zap, CheckCheck, X } from 'lucide-react';
import api from '../api';

// ── Inject styles once ────────────────────────────────────────────────────────
if (!document.getElementById('nb-styles-2027')) {
  const s = document.createElement('style');
  s.id = 'nb-styles-2027';
  s.textContent = `
    @keyframes nb-swing {
      0%,100%{transform:rotate(0deg)}
      8%{transform:rotate(24deg)}
      18%{transform:rotate(-20deg)}
      28%{transform:rotate(16deg)}
      38%{transform:rotate(-12deg)}
      48%{transform:rotate(8deg)}
      58%{transform:rotate(-5deg)}
      68%{transform:rotate(3deg)}
      78%{transform:rotate(-1deg)}
    }
    @keyframes nb-ripple {
      0%{transform:scale(1);opacity:0.6}
      100%{transform:scale(2.6);opacity:0}
    }
    @keyframes nb-badge-pop {
      0%{transform:scale(0)} 65%{transform:scale(1.25)} 100%{transform:scale(1)}
    }
    @keyframes nb-glow-pulse {
      0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,0)}
      50%{box-shadow:0 0 0 6px rgba(251,191,36,0.18)}
    }
    @keyframes nb-sparkle {
      0%,100%{opacity:0;transform:scale(0) rotate(0deg)}
      50%{opacity:1;transform:scale(1) rotate(180deg)}
    }
    @keyframes nb-slide-in {
      from{opacity:0;transform:translateY(-8px) scale(0.97)}
      to{opacity:1;transform:translateY(0) scale(1)}
    }
    @keyframes nb-sheet-up {
      from{opacity:0;transform:translateY(100%)}
      to{opacity:1;transform:translateY(0)}
    }
    @keyframes nb-fade-in {
      from{opacity:0} to{opacity:1}
    }
    .nb-sheet-up { animation: nb-sheet-up 0.28s cubic-bezier(.32,1.1,.64,1) forwards; }
    .nb-swing { animation: nb-swing 1s ease-in-out; transform-origin: 50% 2px; }
    .nb-glow  { animation: nb-glow-pulse 2s ease-in-out infinite; }
    .nb-panel-in { animation: nb-slide-in 0.22s cubic-bezier(.34,1.2,.64,1) forwards; }
  `;
  document.head.appendChild(s);
}

const ICONS = {
  meal:    { icon: UtensilsCrossed, color: '#10b981', bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.25)'  },
  expense: { icon: ShoppingCart,    color: '#f59e0b', bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.25)'  },
  payment: { icon: CreditCard,      color: '#3b82f6', bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.25)'  },
  bill:    { icon: FileText,        color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)',  border: 'rgba(139,92,246,0.25)'  },
  notice:  { icon: MessageSquare,   color: '#ef4444', bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.25)'   },
  general: { icon: Zap,             color: '#94a3b8', bg: 'rgba(148,163,184,0.12)', border: 'rgba(148,163,184,0.20)' },
};

const CAT_LABEL = {
  meal:'Meal', expense:'Expense', payment:'Payment', bill:'Bill', notice:'Notice', general:'Update',
};

const CAT_EMOJI = {
  meal:'🍽️', expense:'🛒', payment:'💰', bill:'📄', notice:'📢', general:'⚡',
};

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60)    return 'just now';
  if (s < 3600)  return `${Math.floor(s/60)}m ago`;
  if (s < 86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

const PANEL_W = 348;
const isMobile = () => window.innerWidth < 640;

export default function NotificationBell({ accentColor = '#fbbf24' }) {
  const [notes,    setNotes]    = useState([]);
  const [open,     setOpen]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [pos,      setPos]      = useState({ top:0, left:0, maxHeight:500 });
  const [mobile,   setMobile]   = useState(isMobile());
  const [swinging, setSwinging] = useState(false);
  const prevCount = useRef(0);
  const btnRef    = useRef(null);
  const panelRef  = useRef(null);

  const unread = notes.filter(n => !n.isRead).length;

  const load = useCallback(async () => {
    try {
      const r = await api.get('/notifications');
      const data = r.data;
      // Ring bell if new notifications arrived
      if (data.filter(n => !n.isRead).length > prevCount.current && prevCount.current >= 0) {
        setSwinging(true);
        setTimeout(() => setSwinging(false), 1100);
      }
      prevCount.current = data.filter(n => !n.isRead).length;
      setNotes(data);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const h = () => setMobile(isMobile());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  const calcPos = useCallback(() => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxH = Math.min(520, vh - rect.bottom - 16);
    let left = rect.right - PANEL_W;
    if (left < 8) left = 8;
    if (left + PANEL_W > vw - 8) left = vw - PANEL_W - 8;
    setPos({ top: rect.bottom + 8, left, maxHeight: maxH });
  }, []);

  const toggle = () => { if (!open && !isMobile()) calcPos(); setOpen(o => !o); };

  useEffect(() => {
    if (!open) return;
    const h = () => calcPos();
    window.addEventListener('scroll', h, true);
    window.addEventListener('resize', h);
    return () => { window.removeEventListener('scroll', h, true); window.removeEventListener('resize', h); };
  }, [open, calcPos]);

  useEffect(() => {
    const h = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) &&
          btnRef.current    && !btnRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('touchstart', h, { passive: true });
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('touchstart', h); };
  }, []);

  const markAllRead = async () => {
    setLoading(true);
    try { await api.patch('/notifications/read-all'); setNotes(p => p.map(n => ({ ...n, isRead: true }))); prevCount.current = 0; }
    catch {} finally { setLoading(false); }
  };

  const markOne = async (id) => {
    try { await api.patch(`/notifications/${id}/read`); setNotes(p => p.map(n => n._id === id ? { ...n, isRead: true } : n)); }
    catch {}
  };

  // ── Exact GlassClear login card style ────────────────────────────────────
  const glassClearStyle = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
    WebkitBackdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
    border: '1px solid rgba(255,255,255,0.35)',
    boxShadow: [
      'inset 0 1px 1px rgba(255,255,255,0.6)',
      'inset 0 -1px 1px rgba(255,255,255,0.2)',
      'inset 0 0 18px rgba(255,255,255,0.08)',
      '0 24px 60px rgba(0,0,0,0.55)',
      '0 8px 24px rgba(0,0,0,0.35)',
    ].join(', '),
  };

  // ── Panel ─────────────────────────────────────────────────────────────────
  const panelStyle = mobile ? {
    position: 'fixed',
    left: 0, right: 0, bottom: 0,
    width: '100%',
    maxHeight: '82vh',
    borderRadius: '24px 24px 0 0',
    zIndex: 9999,
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
    ...glassClearStyle,
    background: 'rgba(7,10,22,0.92)',
    backdropFilter: 'blur(32px) saturate(1.8)',
    WebkitBackdropFilter: 'blur(32px) saturate(1.8)',
    boxShadow: '0 -8px 48px rgba(0,0,0,0.70), inset 0 1px 0 rgba(255,255,255,0.18)',
    border: '1px solid rgba(255,255,255,0.14)',
    borderBottom: 'none',
  } : {
    position: 'fixed',
    top: pos.top,
    left: pos.left,
    width: Math.min(PANEL_W, window.innerWidth - 16),
    maxHeight: pos.maxHeight,
    zIndex: 9999,
    display: 'flex', flexDirection: 'column',
    borderRadius: 22,
    overflow: 'hidden',
    ...glassClearStyle,
  };

  const panel = open && ReactDOM.createPortal(
    <>
    {/* Dark backdrop */}
    <div
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(6px) brightness(0.55)',
        WebkitBackdropFilter: 'blur(6px) brightness(0.55)',
        animation: 'nb-fade-in 0.18s ease forwards',
      }}
    />
    <div
      ref={panelRef}
      className={mobile ? 'nb-sheet-up' : 'nb-panel-in'}
      style={panelStyle}
    >
      {/* Mobile drag handle */}
      {mobile && (
        <div style={{ display:'flex', justifyContent:'center', paddingTop:10, paddingBottom:4, flexShrink:0 }}>
          <div style={{ width:36, height:4, borderRadius:99, background:'rgba(255,255,255,0.22)' }} />
        </div>
      )}
      {/* Top-left sheen — exact match to GlassClear */}
      <div aria-hidden="true" style={{
        position:'absolute', inset:0, borderRadius:'inherit',
        background:'linear-gradient(135deg,rgba(255,255,255,0.20),transparent 40%)',
        pointerEvents:'none', zIndex:0,
      }} />

      {/* 2027 New Year accent line at top */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:2, zIndex:3,
        background:'linear-gradient(90deg,transparent,rgba(251,191,36,0.70),rgba(52,211,153,0.60),rgba(96,165,250,0.60),transparent)',
      }} />

      {/* ── Header ── */}
      <div style={{
        position:'relative', zIndex:1,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'14px 16px 12px',
        borderBottom:'1px solid rgba(255,255,255,0.12)',
        background:'rgba(255,255,255,0.05)',
        flexShrink:0,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {/* 2027 themed bell icon in header */}
          <div style={{
            width:36, height:36, borderRadius:11,
            display:'flex', alignItems:'center', justifyContent:'center',
            background:'linear-gradient(135deg,rgba(251,191,36,0.25),rgba(245,158,11,0.15))',
            border:'1px solid rgba(251,191,36,0.40)',
            boxShadow:'0 0 14px rgba(251,191,36,0.20), inset 0 1px 0 rgba(255,255,255,0.25)',
            flexShrink:0,
          }}>
            <span style={{ fontSize:18, lineHeight:1 }}>🔔</span>
          </div>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <p style={{ color:'rgba(255,255,255,0.95)', fontWeight:700, fontSize:13, lineHeight:1.2, margin:0 }}>
                Notifications
              </p>
              {/* 2027 badge */}
              <span style={{
                fontSize:8, fontWeight:800, padding:'1px 5px', borderRadius:20,
                background:'linear-gradient(135deg,rgba(251,191,36,0.30),rgba(52,211,153,0.20))',
                border:'1px solid rgba(251,191,36,0.35)',
                color:'rgba(251,191,36,0.90)',
                letterSpacing:'0.05em',
              }}>2027</span>
            </div>
            <p style={{ color: unread > 0 ? '#fbbf24' : 'rgba(255,255,255,0.35)', fontSize:10, margin:0, fontWeight:500 }}>
              {unread > 0 ? `${unread} unread` : 'All caught up ✓'}
            </p>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          {unread > 0 && (
            <button onClick={markAllRead} disabled={loading} style={{
              display:'flex', alignItems:'center', gap:4,
              fontSize:10, fontWeight:600, padding:'5px 10px', borderRadius:8,
              background:'rgba(52,211,153,0.15)', border:'1px solid rgba(52,211,153,0.30)',
              color:'#34d399', cursor:'pointer', opacity: loading ? 0.6 : 1,
              WebkitTapHighlightColor:'transparent',
            }}>
              <CheckCheck size={11} /> Read all
            </button>
          )}
          <button onClick={() => setOpen(false)} style={{
            width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center',
            borderRadius:8,
            background:'rgba(255,255,255,0.08)',
            border:'1px solid rgba(255,255,255,0.18)',
            cursor:'pointer', WebkitTapHighlightColor:'transparent',
          }}>
            <X size={13} style={{ color:'rgba(255,255,255,0.55)' }} />
          </button>
        </div>
      </div>

      {/* ── List ── */}
      <div style={{
        overflowY:'auto', flex:1, position:'relative', zIndex:1,
        scrollbarWidth:'thin', scrollbarColor:'rgba(255,255,255,0.10) transparent',
      }}>
        {notes.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'44px 16px', gap:12 }}>
            <div style={{
              width:52, height:52, borderRadius:16,
              display:'flex', alignItems:'center', justifyContent:'center',
              background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.14)',
              fontSize:24,
            }}>🔕</div>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:13, fontWeight:600, margin:0 }}>No activity yet</p>
            <p style={{ color:'rgba(255,255,255,0.25)', fontSize:11, margin:0, textAlign:'center', lineHeight:1.6 }}>
              Manager actions will appear here
            </p>
          </div>
        ) : (
          notes.map((n, i) => {
            const cat  = ICONS[n.category] || ICONS.general;
            const Icon = cat.icon;
            const emoji = CAT_EMOJI[n.category] || '⚡';
            const label = CAT_LABEL[n.category] || 'Update';
            return (
              <div
                key={n._id}
                onClick={() => !n.isRead && markOne(n._id)}
                style={{
                  display:'flex', alignItems:'flex-start', gap:11,
                  padding:'11px 16px',
                  borderBottom: i < notes.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                  background: n.isRead ? 'transparent' : 'rgba(251,191,36,0.04)',
                  cursor: n.isRead ? 'default' : 'pointer',
                  WebkitTapHighlightColor:'transparent',
                  transition:'background 0.15s',
                }}
                onMouseEnter={e => { if (!n.isRead) e.currentTarget.style.background='rgba(255,255,255,0.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = n.isRead ? 'transparent' : 'rgba(251,191,36,0.04)'; }}
              >
                {/* Icon bubble */}
                <div style={{
                  width:36, height:36, borderRadius:11,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  flexShrink:0, marginTop:1,
                  background: cat.bg, border:`1px solid ${cat.border}`,
                  boxShadow:`0 2px 8px ${cat.bg}`,
                }}>
                  <Icon size={15} style={{ color: cat.color }} />
                </div>

                {/* Content */}
                <div style={{ flex:1, minWidth:0 }}>
                  {/* Pills */}
                  <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:4, flexWrap:'wrap' }}>
                    {n.actorName && (
                      <span style={{
                        fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:20,
                        background:'rgba(255,255,255,0.10)', color:'rgba(255,255,255,0.85)',
                        border:'1px solid rgba(255,255,255,0.18)',
                      }}>{n.actorName}</span>
                    )}
                    <span style={{
                      fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:20,
                      background: cat.bg, color: cat.color, border:`1px solid ${cat.border}`,
                      letterSpacing:'0.03em',
                    }}>{emoji} {label}</span>
                  </div>

                  {/* Message */}
                  <p style={{
                    fontSize:12.5, lineHeight:1.5, margin:0,
                    color: n.isRead ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.88)',
                    fontWeight: n.isRead ? 400 : 500,
                    wordBreak:'break-word',
                  }}>{n.message}</p>

                  {/* Time */}
                  <p style={{ fontSize:10, marginTop:4, marginBottom:0, color:'rgba(255,255,255,0.28)' }}>
                    {timeAgo(n.createdAt)}
                    {n.month && (
                      <span style={{ marginLeft:5, color:'rgba(255,255,255,0.18)' }}>
                        · {new Date(0, n.month-1).toLocaleString('en',{month:'short'})} {n.year}
                      </span>
                    )}
                  </p>
                </div>

                {/* Unread dot */}
                {!n.isRead && (
                  <div style={{
                    width:8, height:8, borderRadius:'50%', flexShrink:0, marginTop:6,
                    background:'linear-gradient(135deg,#fbbf24,#f59e0b)',
                    boxShadow:'0 0 8px rgba(251,191,36,0.70)',
                    animation:'nb-badge-pop 0.4s cubic-bezier(.34,1.56,.64,1) forwards',
                  }} />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── Footer ── */}
      {notes.length > 0 && (
        <div style={{
          position:'relative', zIndex:1,
          padding:'9px 16px', flexShrink:0, textAlign:'center',
          borderTop:'1px solid rgba(255,255,255,0.10)',
          background:'rgba(255,255,255,0.03)',
        }}>
          <p style={{ fontSize:10, color:'rgba(255,255,255,0.25)', margin:0 }}>
            {notes.length} notification{notes.length !== 1 ? 's' : ''} · current month
          </p>
        </div>
      )}
    </div>,
    </>,
    document.body
  );

  // ── Bell Button ───────────────────────────────────────────────────────────
  return (
    <div style={{ position:'relative', zIndex:300 }}>
      <button
        ref={btnRef}
        onClick={toggle}
        className={unread > 0 && !open ? 'nb-glow' : ''}
        style={{
          position:'relative',
          display:'flex', alignItems:'center', justifyContent:'center',
          width:40, height:40, borderRadius:13,
          cursor:'pointer', border:'none', padding:0,
          WebkitTapHighlightColor:'transparent',
          // GlassClear style on the button itself
          background: open
            ? 'rgba(251,191,36,0.18)'
            : unread > 0
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.05)',
          backdropFilter:'blur(2px) saturate(1.6) brightness(1.1)',
          WebkitBackdropFilter:'blur(2px) saturate(1.6) brightness(1.1)',
          border: open
            ? '1px solid rgba(251,191,36,0.50)'
            : unread > 0
            ? '1px solid rgba(255,255,255,0.30)'
            : '1px solid rgba(255,255,255,0.18)',
          boxShadow: open
            ? 'inset 0 1px 1px rgba(255,255,255,0.5), 0 0 16px rgba(251,191,36,0.25)'
            : 'inset 0 1px 1px rgba(255,255,255,0.4), inset 0 0 10px rgba(255,255,255,0.05)',
          transition:'all 0.2s ease',
          outline: open ? '2px solid rgba(251,191,36,0.25)' : 'none',
          outlineOffset: 2,
        }}
      >
        {/* Ripple ring when unread */}
        {unread > 0 && !open && (
          <span style={{
            position:'absolute', inset:-5, borderRadius:18,
            border:'1.5px solid rgba(251,191,36,0.45)',
            animation:'nb-ripple 2s ease-out infinite',
            pointerEvents:'none',
          }} />
        )}

        {/* Sparkle top-right when unread */}
        {unread > 0 && !open && (
          <span style={{
            position:'absolute', top:-2, right:-2, fontSize:9,
            animation:'nb-sparkle 2s ease-in-out infinite',
            pointerEvents:'none',
          }}>✨</span>
        )}

        {/* Bell emoji with swing animation */}
        <span
          className={swinging ? 'nb-swing' : ''}
          style={{ fontSize:19, lineHeight:1, display:'block', userSelect:'none' }}
        >
          {open ? '🔔' : unread > 0 ? '🔔' : '🔕'}
        </span>

        {/* Badge */}
        {unread > 0 && (
          <span style={{
            position:'absolute', top:-5, right:-5,
            minWidth:17, height:17, fontSize:9, fontWeight:800,
            background:'linear-gradient(135deg,#ef4444,#dc2626)',
            color:'#fff', borderRadius:999,
            border:'2px solid #070c1a',
            padding:'0 3px',
            display:'flex', alignItems:'center', justifyContent:'center',
            lineHeight:1,
            boxShadow:'0 2px 8px rgba(239,68,68,0.55)',
            animation:'nb-badge-pop 0.4s cubic-bezier(.34,1.56,.64,1) forwards',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {panel}
    </div>
  );
}
