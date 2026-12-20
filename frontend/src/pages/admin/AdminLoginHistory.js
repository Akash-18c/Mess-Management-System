import React, { useEffect, useState } from 'react';
import { LogIn, Wifi, WifiOff, Search, Clock } from 'lucide-react';
import api from '../../api';

const rn = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };

const ROLE_COLOR = {
  admin:   { text: '#f87171', bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.25)' },
  manager: { text: '#fbbf24', bg: 'rgba(251,191,36,0.15)',  border: 'rgba(251,191,36,0.25)'  },
  member:  { text: '#34d399', bg: 'rgba(52,211,153,0.15)',  border: 'rgba(52,211,153,0.25)'  },
};

const glass = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(20px) saturate(1.4)',
  WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 24px rgba(0,0,0,0.4)',
};

function fmt(d) {
  const date = new Date(d);
  return {
    date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
  };
}

function duration(secs) {
  if (!secs || secs < 0) return null;
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m`;
  return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
}

export default function AdminLoginHistory() {
  const [logs, setLogs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole]     = useState('all');

  useEffect(() => {
    api.get('/admin/login-logs')
      .then(r => setLogs(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter(l =>
    (role === 'all' || l.role === role) &&
    (!search || rn(l.name).toLowerCase().includes(search.toLowerCase()))
  );

  const today      = new Date().toDateString();
  const todayCount = logs.filter(l => new Date(l.loginAt).toDateString() === today).length;
  const activeNow  = logs.filter(l => !l.logoutAt).length;

  return (
    <div className="space-y-4 max-w-2xl">

      {/* Header */}
      <div className="rounded-2xl px-4 py-3.5 flex items-center gap-3" style={glass}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.25)' }}>
          <Clock size={15} className="text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-sm">Login History</p>
          <p className="text-slate-500 text-[10px]">{logs.length} sessions · {todayCount} today · {activeNow} active</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="flex items-center gap-2 flex-1 rounded-xl px-3 py-2.5" style={glass}>
          <Search size={13} className="text-slate-500 flex-shrink-0" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name…"
            className="bg-transparent outline-none text-white text-sm flex-1 min-w-0 placeholder:text-slate-600"
          />
        </div>
        <select value={role} onChange={e => setRole(e.target.value)}
          className="rounded-xl px-3 text-sm outline-none"
          style={{ ...glass, color: 'rgba(255,255,255,0.65)', minWidth: 100 }}>
          <option value="all"     style={{ background: '#0f172a' }}>All</option>
          <option value="member"  style={{ background: '#0f172a' }}>Member</option>
          <option value="manager" style={{ background: '#0f172a' }}>Manager</option>
          <option value="admin"   style={{ background: '#0f172a' }}>Admin</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(k => (
            <div key={k} className="rounded-2xl p-4 flex items-center gap-3" style={glass}>
              <div className="w-10 h-10 rounded-xl animate-pulse flex-shrink-0" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-28 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.07)' }} />
                <div className="h-2.5 w-40 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.05)' }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl py-12 text-center" style={glass}>
          <p className="text-slate-500 text-sm">No sessions found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(l => {
            const rc      = ROLE_COLOR[l.role] || ROLE_COLOR.member;
            const active  = !l.logoutAt;
            const login   = fmt(l.loginAt);
            const logout  = l.logoutAt ? fmt(l.logoutAt) : null;
            const dur     = duration(l.duration);
            return (
              <div key={l._id} className="rounded-2xl px-4 py-3 flex items-center gap-3"
                style={{ ...glass, background: active ? 'rgba(96,165,250,0.07)' : 'rgba(255,255,255,0.04)', borderColor: active ? 'rgba(96,165,250,0.18)' : 'rgba(255,255,255,0.08)' }}>

                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background: rc.bg, border: `1px solid ${rc.border}`, color: rc.text }}>
                  {rn(l.name)?.[0]?.toUpperCase()}
                </div>

                {/* Main info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-semibold text-sm truncate">{rn(l.name)}</p>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                      style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.border}` }}>
                      {l.role}
                    </span>
                    {active && (
                      <span className="flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                        style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.25)' }}>
                        <Wifi size={8} /> Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-[11px] text-slate-400">
                      <span className="text-slate-500">In </span>{login.time} · {login.date}
                    </span>
                    {logout && (
                      <span className="text-[11px] text-slate-400">
                        <span className="text-slate-500">Out </span>{logout.time} · {logout.date}
                      </span>
                    )}
                    {dur && (
                      <span className="text-[11px] font-semibold" style={{ color: 'rgba(255,255,255,0.35)' }}>
                        {dur}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status icon */}
                <div className="flex-shrink-0">
                  {active
                    ? <Wifi size={14} className="text-blue-400" />
                    : <WifiOff size={14} className="text-slate-600" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > 0 && (
        <p className="text-center text-[10px] text-slate-700 pb-2">
          {filtered.length} of {logs.length} sessions
        </p>
      )}
    </div>
  );
}
