import React, { useEffect, useState, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { UtensilsCrossed, ShoppingCart, CreditCard, FileText, MessageSquare, Zap, CheckCheck, X } from 'lucide-react';
import api from '../api';

// ── Inject styles once ────────────────────────────────────────────────────────
if (!document.getElementById('nb-styles')) {
  const s = document.createElement('style');
  s.id = 'nb-styles';
  s.textContent = `
    @keyframes nb-ring {
      0%,100%{transform:rotate(0deg)}
      8%{transform:rotate(22deg)}
      16%{transform:rotate(-18deg)}
      24%{transform:rotate(16deg)}
      32%{transform:rotate(-12deg)}
      40%{transform:rotate(8deg)}
      48%{transform:rotate(-5deg)}
      56%{transform:rotate(3deg)}
    }
    @keyframes nb-pulse {
      0%,100%{transform:scale(1);opacity:1}
      50%{transform:scale(1.18);opacity:0.7}
    }
    @keyframes nb-ripple {
      0%{transform:scale(0.8);opacity:0.7}
      100%{transform:scale(2.2);opacity:0}
    }
    @keyframes nb-dot-pop {
      0%{transform:scale(0)} 70%{transform:scale(1.3)} 100%{transform:scale(1)}
    }
    @keyframes nb-shimmer {
      0%{background-position:-200% center}
      100%{background-position:200% center}
    }
    .nb-bell-ring { animation: nb-ring 1s ease-in-out infinite; transform-origin: 50% 0%; }
    .nb-dot-pop   { animation: nb-dot-pop 0.4s cubic-bezier(.34,1.56,.64,1) forwards; }
  `;
  document.head.appendChild(s);
}

const ICONS = {
  meal:    { icon: UtensilsCrossed, color: '#10b981', bg: 'rgba(16,185,129,0.12)',  border: 'rgba(16,185,129,0.22)'  },
  expense: { icon: ShoppingCart,    color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  border: 'rgba(245,158,11,0.22)'  },
  payment: { icon: CreditCard,      color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.22)'  },
  bill:    { icon: FileText,        color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)',  border: 'rgba(139,92,246,0.22)'  },
  notice:  { icon: MessageSquare,   color: '#ef4444', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.22)'   },
  general: { icon: Zap,             color: '#64748b', bg: 'rgba(100,116,139,0.10)', border: 'rgba(100,116,139,0.18)' },
};

const ROLE_PILL = {
  manager: { text: '#92400e', bg: '#fef3c7', border: '#fde68a' },
  member:  { text: '#065f46', bg: '#d1fae5', border: '#a7f3d0' },
  admin:   { text: '#1e1b4b', bg: '#ede9fe', border: '#c4b5fd' },
};

const CAT_LABEL = {
  meal: 'Meal', expense: 'Expense', payment: 'Payment',
  bill: 'Bill', notice: 'Notice', general: 'Update',
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const PANEL_W = 340;

export default function NotificationBell({ accentColor = '#f59e0b' }) {
  const [notes,   setNotes]   = useState([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [pos,     setPos]     = useState({ top: 0, left: 0, maxHeight: 480 });
  const btnRef   = useRef(null);
  const panelRef = useRef(null);

  const unread = notes.filter(n => !n.isRead).length;

  const load = useCallback(async () => {
    try { const r = await api.get('/notifications'); setNotes(r.data); } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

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

  const toggle = () => { if (!open) calcPos(); setOpen(o => !o); };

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
    try { await api.patch('/notifications/read-all'); setNotes(p => p.map(n => ({ ...n, isRead: true }))); }
    catch {} finally { setLoading(false); }
  };

  const markOne = async (id) => {
    try { await api.patch(`/notifications/${id}/read`); setNotes(p => p.map(n => n._id === id ? { ...n, isRead: true } : n)); }
    catch {}
  };

  // ── Panel ─────────────────────────────────────────────────────────────────
  const panel = open && ReactDOM.createPortal(
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        top: pos.top,
        left: pos.left,
        width: Math.min(PANEL_W, window.innerWidth - 16),
        maxHeight: pos.maxHeight,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        // iOS frosted white glass
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(48px) saturate(180%)',
        WebkitBackdropFilter: 'blur(48px) saturate(180%)',
        border: '1px solid rgba(255,255,255,0.90)',
        borderRadius: 20,
        boxShadow: '0 8px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,1)',
        overflow: 'hidden',
      }}
    >
      {/* Top shimmer */}
      <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'rgba(255,255,255,1)', pointerEvents:'none', zIndex:2 }} />

      {/* ── Header ── */}
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'14px 16px 12px',
        borderBottom:'1px solid rgba(0,0,0,0.07)',
        background:'rgba(255,255,255,0.60)',
        flexShrink:0,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {/* Bell icon in header */}
          <div style={{
            width:34, height:34, borderRadius:10,
            display:'flex', alignItems:'center', justifyContent:'center',
            background:'linear-gradient(135deg,#fef3c7,#fde68a)',
            border:'1px solid #fcd34d',
            boxShadow:'0 2px 8px rgba(245,158,11,0.25)',
            flexShrink:0,
          }}>
            <span style={{ fontSize:17, lineHeight:1 }}>🔔</span>
          </div>
          <div>
            <p style={{ color:'#0f172a', fontWeight:700, fontSize:14, lineHeight:1.2, margin:0 }}>Notifications</p>
            <p style={{ color: unread > 0 ? '#f59e0b' : '#94a3b8', fontSize:11, margin:0, fontWeight:500 }}>
              {unread > 0 ? `${unread} new` : 'All caught up ✓'}
            </p>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          {unread > 0 && (
            <button onClick={markAllRead} disabled={loading} style={{
              display:'flex', alignItems:'center', gap:4,
              fontSize:11, fontWeight:600, padding:'5px 10px', borderRadius:8,
              background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.30)',
              color:'#059669', cursor:'pointer', opacity: loading ? 0.6 : 1,
              WebkitTapHighlightColor:'transparent',
            }}>
              <CheckCheck size={12} /> Mark all
            </button>
          )}
          <button onClick={() => setOpen(false)} style={{
            width:28, height:28, display:'flex', alignItems:'center', justifyContent:'center',
            borderRadius:8, background:'rgba(0,0,0,0.06)', border:'1px solid rgba(0,0,0,0.08)',
            cursor:'pointer', WebkitTapHighlightColor:'transparent',
          }}>
            <X size={13} style={{ color:'#64748b' }} />
          </button>
        </div>
      </div>

      {/* ── List ── */}
      <div style={{ overflowY:'auto', flex:1, scrollbarWidth:'thin', scrollbarColor:'rgba(0,0,0,0.10) transparent' }}>
        {notes.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'44px 16px', gap:12 }}>
            <div style={{ fontSize:40, lineHeight:1 }}>🔕</div>
            <p style={{ color:'#475569', fontSize:13, fontWeight:600, margin:0 }}>No notifications yet</p>
            <p style={{ color:'#94a3b8', fontSize:11, margin:0, textAlign:'center', lineHeight:1.5 }}>
              Manager actions will appear here
            </p>
          </div>
        ) : (
          notes.map((n, i) => {
            const cat  = ICONS[n.category] || ICONS.general;
            const Icon = cat.icon;
            const rp   = ROLE_PILL[n.actorRole] || ROLE_PILL.member;
            const catLabel = CAT_LABEL[n.category] || 'Update';
            return (
              <div
                key={n._id}
                onClick={() => !n.isRead && markOne(n._id)}
                style={{
                  display:'flex', alignItems:'flex-start', gap:11,
                  padding:'11px 16px',
                  borderBottom: i < notes.length - 1 ? '1px solid rgba(0,0,0,0.06)' : 'none',
                  background: n.isRead ? 'transparent' : 'rgba(245,158,11,0.05)',
                  cursor: n.isRead ? 'default' : 'pointer',
                  WebkitTapHighlightColor:'transparent',
                  transition:'background 0.15s',
                }}
                onMouseEnter={e => { if (!n.isRead) e.currentTarget.style.background = 'rgba(0,0,0,0.03)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = n.isRead ? 'transparent' : 'rgba(245,158,11,0.05)'; }}
              >
                {/* Category icon */}
                <div style={{
                  width:36, height:36, borderRadius:11,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  flexShrink:0, marginTop:1,
                  background: cat.bg,
                  border:`1px solid ${cat.border}`,
                  boxShadow:`0 2px 6px ${cat.bg}`,
                }}>
                  <Icon size={15} style={{ color: cat.color }} />
                </div>

                {/* Content */}
                <div style={{ flex:1, minWidth:0 }}>
                  {/* Pills row */}
                  <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:4, flexWrap:'wrap' }}>
                    <span style={{
                      fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:20,
                      background: rp.bg, color: rp.text, border:`1px solid ${rp.border}`,
                      letterSpacing:'0.01em',
                    }}>
                      {n.actorName || n.actorRole}
                    </span>
                    <span style={{
                      fontSize:10, fontWeight:600, padding:'2px 7px', borderRadius:20,
                      background: cat.bg, color: cat.color, border:`1px solid ${cat.border}`,
                    }}>
                      {catLabel}
                    </span>
                  </div>

                  {/* Message */}
                  <p style={{
                    fontSize:12.5, lineHeight:1.5, margin:0,
                    color: n.isRead ? '#94a3b8' : '#1e293b',
                    fontWeight: n.isRead ? 400 : 500,
                    wordBreak:'break-word',
                  }}>
                    {n.message}
                  </p>

                  {/* Time */}
                  <p style={{ fontSize:10.5, marginTop:4, marginBottom:0, color:'#94a3b8', fontWeight:400 }}>
                    {timeAgo(n.createdAt)}
                    {n.month && (
                      <span style={{ marginLeft:6, color:'#cbd5e1' }}>
                        · {new Date(0, n.month - 1).toLocaleString('en', { month: 'short' })} {n.year}
                      </span>
                    )}
                  </p>
                </div>

                {/* Unread dot */}
                {!n.isRead && (
                  <div className="nb-dot-pop" style={{
                    width:8, height:8, borderRadius:'50%', flexShrink:0, marginTop:5,
                    background:'linear-gradient(135deg,#f59e0b,#ef4444)',
                    boxShadow:'0 0 6px rgba(245,158,11,0.6)',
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
          padding:'9px 16px', flexShrink:0, textAlign:'center',
          borderTop:'1px solid rgba(0,0,0,0.07)',
          background:'rgba(255,255,255,0.50)',
        }}>
          <p style={{ fontSize:10.5, color:'#94a3b8', margin:0 }}>
            {notes.length} notification{notes.length !== 1 ? 's' : ''} · current month only
          </p>
        </div>
      )}
    </div>,
    document.body
  );

  // ── Bell Button ───────────────────────────────────────────────────────────
  return (
    <div style={{ position:'relative', zIndex:300 }}>
      <button
        ref={btnRef}
        onClick={toggle}
        style={{
          position:'relative',
          display:'flex', alignItems:'center', justifyContent:'center',
          width:38, height:38, borderRadius:12,
          cursor:'pointer',
          WebkitTapHighlightColor:'transparent',
          border:'none', padding:0,
          // Attractive gradient bell button
          background: open
            ? 'linear-gradient(135deg,#fef3c7,#fde68a)'
            : unread > 0
            ? 'linear-gradient(135deg,rgba(245,158,11,0.22),rgba(239,68,68,0.18))'
            : 'rgba(255,255,255,0.08)',
          boxShadow: open
            ? '0 4px 16px rgba(245,158,11,0.35), inset 0 1px 0 rgba(255,255,255,0.8)'
            : unread > 0
            ? '0 4px 14px rgba(245,158,11,0.25), 0 0 0 1px rgba(245,158,11,0.30)'
            : '0 2px 8px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.08)',
          outline: open ? '2px solid rgba(245,158,11,0.40)' : 'none',
          outlineOffset: 2,
          transition:'all 0.2s ease',
        }}
      >
        {/* Ripple ring when unread */}
        {unread > 0 && !open && (
          <span style={{
            position:'absolute', inset:-4, borderRadius:16,
            border:'1.5px solid rgba(245,158,11,0.40)',
            animation:'nb-ripple 1.8s ease-out infinite',
            pointerEvents:'none',
          }} />
        )}

        {/* Bell emoji — rings when unread */}
        <span
          className={unread > 0 && !open ? 'nb-bell-ring' : ''}
          style={{ fontSize:18, lineHeight:1, display:'block', userSelect:'none' }}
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
            boxShadow:'0 2px 6px rgba(239,68,68,0.50)',
            animation:'nb-pulse 2s ease-in-out infinite',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {panel}
    </div>
  );
}
