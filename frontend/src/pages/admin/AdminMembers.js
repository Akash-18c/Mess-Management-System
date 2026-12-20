import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, UserCheck, UserX, Trash2, X, ShieldCheck, Sparkles, KeyRound, Eye, EyeOff, Lock, CheckCircle, XCircle, Bell, LogOut } from 'lucide-react';
import api from '../../api';

const EMPTY = { name: '', email: '', password: '', phone: '', room: '', joinDate: '', role: 'member' };

const glass = {
  background: 'rgba(255,255,255,0.06)',
  backdropFilter: 'blur(20px) saturate(1.4)',
  WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 24px rgba(0,0,0,0.4)',
};

const modalGlass = {
  background: 'rgba(10,15,30,0.96)',
  backdropFilter: 'blur(48px)',
  WebkitBackdropFilter: 'blur(48px)',
  border: '1px solid rgba(255,255,255,0.12)',
  boxShadow: '0 24px 64px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.08)',
};

const realName = (name) => { const m = name?.match(/^\w+\s*\((.+)\)$/); return m ? m[1] : (name || ''); };

const roleAccent = {
  admin:   { avatarBg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.25)',   text: '#f87171' },
  manager: { avatarBg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.22)',  text: '#fbbf24' },
  member:  { avatarBg: 'rgba(20,184,166,0.15)', border: 'rgba(20,184,166,0.18)',  text: '#2dd4bf' },
};

export default function AdminMembers() {
  const [members,       setMembers]       = useState([]);
  const [pending,        setPending]        = useState([]);
  const [approveModal,  setApproveModal]  = useState(null); // { id, name, email }
  const [approveRole,   setApproveRole]   = useState('member');
  const [approveLoading,setApproveLoading]= useState(false);
  const [modal,         setModal]         = useState(false);
  const [editing,       setEditing]       = useState(null);
  const [form,          setForm]          = useState(EMPTY);
  const [loading,       setLoading]       = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [pinModal,      setPinModal]      = useState(false);
  const [pin,           setPin]           = useState('');
  const [pinError,      setPinError]      = useState('');
  const [credentials,   setCredentials]   = useState(null);
  const [showPassMap,   setShowPassMap]   = useState({});
  const [showFormPass,  setShowFormPass]  = useState(false);

  const [forceLoggingOut, setForceLoggingOut] = useState({});

  const forceLogout = async (m) => {
    setForceLoggingOut(p => ({ ...p, [m._id]: true }));
    try {
      await api.post(`/admin/members/${m._id}/force-logout`);
      toast.success(`${realName(m.name)} logged out`);
    } catch { toast.error('Failed'); }
    finally { setForceLoggingOut(p => ({ ...p, [m._id]: false })); }
  };

  const load = async () => {
    try {
      const [mRes, pRes] = await Promise.all([api.get('/admin/members'), api.get('/admin/members/pending')]);
      setMembers(mRes.data.filter(m => m.isApproved !== false));
      setPending(pRes.data);
    } catch {}
  };

  const openCredentials = () => { setPinModal(true); setPin(''); setPinError(''); };
  const submitPin = async () => {
    if (pin !== '99077') { setPinError('Incorrect code. Try again.'); setPin(''); return; }
    try {
      const r = await api.get('/admin/credentials');
      setCredentials(r.data);
      setPinModal(false);
    } catch { setPinError('Failed to load credentials.'); }
  };

  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setShowFormPass(false); setModal(true); };
  const openEdit = (m) => {
    setEditing(m._id);
    setForm({ name: m.name, email: m.email, password: '', phone: m.phone || '', room: m.room || '', joinDate: m.joinDate?.slice(0, 10) || '', role: m.role });
    setShowFormPass(false);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/admin/members/${editing}`, payload);
        toast.success('Member updated');
      } else {
        await api.post('/admin/members', form);
        toast.success('Member added');
      }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const toggleActive = async (m) => {
    await api.put(`/admin/members/${m._id}`, { isActive: !m.isActive });
    toast.success(m.isActive ? 'Member disabled' : 'Member enabled');
    load();
  };

  const hardDelete = async (id) => {
    try {
      await api.delete(`/admin/members/${id}`);
      toast.success('Member deleted');
      setDeleteConfirm(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error deleting'); }
  };

  const openApprove = (m) => { setApproveModal(m); setApproveRole('member'); };

  const confirmApprove = async () => {
    if (!approveModal) return;
    setApproveLoading(true);
    try {
      await api.put(`/admin/members/${approveModal._id}/approve`);
      if (approveRole !== 'member')
        await api.put(`/admin/members/${approveModal._id}`, { role: approveRole });
      toast.success(`${approveModal.name} approved as ${approveRole}!`);
      setApproveModal(null); load();
    } catch { toast.error('Failed to approve'); }
    finally { setApproveLoading(false); }
  };

  const rejectMember = async (id, name) => {
    try {
      await api.delete(`/admin/members/${id}/reject`);
      toast.success(`${name} rejected and removed.`);
      load();
    } catch { toast.error('Failed to reject'); }
  };

  const active   = members.filter(m => m.isActive);
  const inactive = members.filter(m => !m.isActive);

  const MemberTable = ({ rows, label, labelColor }) => (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-widest mb-2.5 pl-1`} style={{ color: labelColor }}>{label}</p>
      <div className="rounded-2xl overflow-hidden" style={glass}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Room</th>
                <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Phone</th>
                <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                <th className="text-left py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-right py-2.5 px-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(m => {
                const ac = roleAccent[m.role] || roleAccent.member;
                return (
                  <tr key={m._id}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', opacity: m.isActive ? 1 : 0.55 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: ac.avatarBg, border: `1px solid ${ac.border}`, color: ac.text }}>
                          {realName(m.name)?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-semibold text-sm truncate">{realName(m.name)}</p>
                          <p className="text-slate-500 text-[11px] truncate">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-sm hidden sm:table-cell">{m.room || '—'}</td>
                    <td className="py-3 px-4 text-slate-400 text-sm hidden md:table-cell">{m.phone || '—'}</td>
                    <td className="py-3 px-4">
                      {m.role === 'admin'   && <span className="badge-admin   text-[10px]">Admin</span>}
                      {m.role === 'manager' && <span className="badge-manager text-[10px]">Manager</span>}
                      {m.role === 'member'  && <span className="badge-member  text-[10px]">Member</span>}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${m.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {m.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => openEdit(m)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(99,102,241,0.10)', border: '1px solid rgba(99,102,241,0.20)', WebkitTapHighlightColor: 'transparent' }}
                          title="Edit">
                          <Pencil size={12} className="text-violet-400" />
                        </button>
                        <button onClick={() => toggleActive(m)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: m.isActive ? 'rgba(245,158,11,0.10)' : 'rgba(52,211,153,0.10)', border: `1px solid ${m.isActive ? 'rgba(245,158,11,0.20)' : 'rgba(52,211,153,0.20)'}`, WebkitTapHighlightColor: 'transparent' }}
                          title={m.isActive ? 'Disable' : 'Enable'}>
                          {m.isActive ? <UserX size={12} className="text-amber-400" /> : <UserCheck size={12} className="text-teal-400" />}
                        </button>
                        {m.role !== 'admin' && (
                          <button onClick={() => forceLogout(m)}
                            disabled={forceLoggingOut[m._id]}
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.20)', WebkitTapHighlightColor: 'transparent', opacity: forceLoggingOut[m._id] ? 0.5 : 1 }}
                            title="Force Logout">
                            <LogOut size={12} className="text-red-400" />
                          </button>
                        )}
                        {m.role !== 'admin' && (
                          <button onClick={() => setDeleteConfirm(m)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: 'rgba(248,113,113,0.10)', border: '1px solid rgba(248,113,113,0.20)', WebkitTapHighlightColor: 'transparent' }}
                            title="Delete">
                            <Trash2 size={12} className="text-red-400" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="rounded-2xl p-4 px-5 flex items-center justify-between gap-3" style={glass}>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles size={15} style={{ color: '#2dd4bf' }} className="flex-shrink-0" />
            <h1 style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: 'clamp(1.3rem,5vw,1.8rem)', fontWeight: 700,
              background: 'linear-gradient(135deg,#ffffff 0%,#99f6e4 40%,#2dd4bf 75%,#0d9488 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              lineHeight: 1.2,
            }}>Members</h1>
          </div>
          <p className="text-slate-500 text-[11px] mt-0.5 pl-5">
            {active.length} active · {inactive.length} disabled
            {pending.length > 0 && <span className="ml-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold" style={{ background:'rgba(245,158,11,0.15)', color:'#fbbf24', border:'1px solid rgba(245,158,11,0.25)' }}>{pending.length} pending</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={openCredentials} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl flex-shrink-0"
            style={{ background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.25)', color: '#fbbf24', WebkitTapHighlightColor: 'transparent' }}>
            <Eye size={13} /> View Credentials
          </button>
          <button onClick={openAdd} className="btn-primary flex items-center gap-1.5 text-xs px-3 py-2 flex-shrink-0">
            <Plus size={14} /> Add Member
          </button>
        </div>
      </div>

      {/* ── Pending Approvals ── */}
      {pending.length > 0 && (
        <div>
          {/* Section header */}
          <div className="flex items-center gap-2.5 mb-3 pl-1">
            <div className="relative flex-shrink-0">
              <Bell size={14} style={{ color: '#fbbf24' }} />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: '#fbbf24' }}>Pending Approval</p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background:'rgba(245,158,11,0.18)', color:'#fbbf24', border:'1px solid rgba(245,158,11,0.30)' }}>{pending.length}</span>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pending.map((m) => (
              <div key={m._id} className="relative rounded-2xl overflow-hidden flex flex-col"
                style={{
                  background: 'linear-gradient(145deg, rgba(245,158,11,0.07) 0%, rgba(10,15,30,0.95) 60%)',
                  border: '1px solid rgba(245,158,11,0.22)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(245,158,11,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
                  backdropFilter: 'blur(32px)',
                  WebkitBackdropFilter: 'blur(32px)',
                }}>

                {/* Top shimmer line */}
                <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(245,158,11,0.60),transparent)' }} />

                {/* Card body */}
                <div className="p-4 flex items-start gap-3.5 flex-1">
                  {/* Avatar with glow */}
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold"
                      style={{
                        background: 'linear-gradient(135deg, rgba(245,158,11,0.25) 0%, rgba(251,191,36,0.12) 100%)',
                        border: '1.5px solid rgba(245,158,11,0.40)',
                        color: '#fbbf24',
                        boxShadow: '0 0 20px rgba(245,158,11,0.20), inset 0 1px 0 rgba(255,255,255,0.10)',
                      }}>
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                    {/* Google badge */}
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
                      <svg width="11" height="11" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                      </svg>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-white font-semibold text-sm truncate">{realName(m.name)}</p>
                    </div>
                    <p className="text-slate-400 text-[11px] truncate mb-1">{m.email}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide"
                        style={{ background:'rgba(245,158,11,0.15)', color:'#fbbf24', border:'1px solid rgba(245,158,11,0.28)' }}>Pending</span>
                      <span className="text-slate-600 text-[10px]">
                        {new Date(m.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button onClick={() => openApprove(m)}
                    className="flex items-center justify-center gap-2 py-3 text-xs font-bold tracking-wide transition-all duration-200"
                    style={{ color:'#34d399', background:'rgba(16,185,129,0.08)', borderRight:'1px solid rgba(255,255,255,0.06)', WebkitTapHighlightColor:'transparent' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(16,185,129,0.18)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(16,185,129,0.08)'}>
                    <CheckCircle size={14} strokeWidth={2.5} />Approve
                  </button>
                  <button onClick={() => rejectMember(m._id, m.name)}
                    className="flex items-center justify-center gap-2 py-3 text-xs font-bold tracking-wide transition-all duration-200"
                    style={{ color:'#f87171', background:'rgba(248,113,113,0.06)', WebkitTapHighlightColor:'transparent' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(248,113,113,0.16)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(248,113,113,0.06)'}>
                    <XCircle size={14} strokeWidth={2.5} />Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {members.length === 0 && pending.length === 0 && (
        <div className="rounded-2xl py-12 text-center text-slate-600 text-sm" style={glass}>No members yet</div>
      )}

      {active.length > 0 && <MemberTable rows={active} label="Active Members" labelColor="#2dd4bf" />}
      {inactive.length > 0 && <MemberTable rows={inactive} label="Disabled" labelColor="#475569" />}

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl overflow-hidden" style={modalGlass}>

            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <h2 className="font-bold text-white text-sm">{editing ? '✏️ Edit Member' : '👤 Add Member'}</h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400"
                style={{ background: 'rgba(255,255,255,0.06)', WebkitTapHighlightColor: 'transparent' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs">Name</label>
                  <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div>
                  <label className="label text-xs">Email</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
                <div>
                  <label className="label text-xs">Room</label>
                  <input className="input" value={form.room} onChange={e => setForm({...form, room: e.target.value})} />
                </div>
                <div>
                  <label className="label text-xs">Phone</label>
                  <input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
                <div>
                  <label className="label text-xs">Join Date</label>
                  <input className="input" type="date" value={form.joinDate} onChange={e => setForm({...form, joinDate: e.target.value})} />
                </div>
                <div>
                  <label className="label text-xs flex items-center gap-1"><ShieldCheck size={12} />Role</label>
                  <div className="relative">
                    <select className="input appearance-none pr-8 cursor-pointer" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                      <option value="member">Member</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">▾</div>
                  </div>
                </div>
              </div>

              {/* Password section */}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '12px' }}>
                <label className="label text-xs flex items-center gap-1.5">
                  <KeyRound size={12} className="text-amber-400" />
                  {editing ? 'Change Password' : 'Password'}
                  {editing && <span className="text-slate-600 font-normal">(leave blank to keep)</span>}
                </label>
                <div className="relative">
                  <input className="input pr-10" type={showFormPass ? 'text' : 'password'}
                    placeholder={editing ? 'Enter new password…' : 'mess1234'}
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    required={!editing} />
                  <button type="button" onClick={() => setShowFormPass(p => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg"
                    style={{ background: 'rgba(255,255,255,0.06)', WebkitTapHighlightColor: 'transparent' }}>
                    {showFormPass ? <EyeOff size={13} className="text-slate-400" /> : <Eye size={13} className="text-slate-400" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
                <button type="submit" className="btn-primary flex-1 text-sm" disabled={loading}>
                  {loading ? 'Saving…' : editing ? 'Update' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PIN Modal ── */}
      {pinModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-xs rounded-t-3xl sm:rounded-2xl p-5 space-y-4" style={modalGlass}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock size={15} className="text-amber-400" />
                <h2 className="font-bold text-white text-sm">Enter Access Code</h2>
              </div>
              <button onClick={() => setPinModal(false)}
                className="w-7 h-7 flex items-center justify-center rounded-xl text-slate-400"
                style={{ background: 'rgba(255,255,255,0.06)', WebkitTapHighlightColor: 'transparent' }}>
                <X size={14} />
              </button>
            </div>
            <input
              className="input text-center text-lg tracking-widest"
              type="password" maxLength={10}
              placeholder="Enter code"
              value={pin}
              onChange={e => { setPin(e.target.value); setPinError(''); }}
              onKeyDown={e => e.key === 'Enter' && submitPin()}
              autoFocus
            />
            {pinError && <p className="text-red-400 text-xs text-center">{pinError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setPinModal(false)} className="btn-secondary flex-1 text-sm">Cancel</button>
              <button onClick={submitPin} className="btn-primary flex-1 text-sm">Unlock</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Credentials Modal ── */}
      {credentials && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl overflow-hidden" style={modalGlass}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2">
                <KeyRound size={15} className="text-amber-400" />
                <h2 className="font-bold text-white text-sm">Member Credentials</h2>
              </div>
              <button onClick={() => { setCredentials(null); setShowPassMap({}); }}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400"
                style={{ background: 'rgba(255,255,255,0.06)', WebkitTapHighlightColor: 'transparent' }}>
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: '70vh' }}>
              {credentials.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-8">No members found</p>
              )}
              {credentials.map((c, i) => {
                const ac = roleAccent[c.role] || roleAccent.member;
                const shown = showPassMap[c._id];
                return (
                  <div key={c._id} className="flex items-center gap-3 px-5 py-3.5"
                    style={{ borderBottom: i < credentials.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', opacity: c.isActive ? 1 : 0.45 }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: ac.avatarBg, border: `1px solid ${ac.border}`, color: ac.text }}>
                      {realName(c.name)?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{realName(c.name)}</p>
                      <p className="text-slate-500 text-xs truncate">{c.email}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-mono text-sm tabular-nums"
                        style={{ color: '#fbbf24', letterSpacing: shown ? '0.05em' : '0.2em' }}>
                        {shown ? (c.plainPassword || 'mess1234') : '••••••'}
                      </span>
                      <button onClick={() => setShowPassMap(p => ({ ...p, [c._id]: !p[c._id] }))}
                        className="w-7 h-7 flex items-center justify-center rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.06)', WebkitTapHighlightColor: 'transparent' }}>
                        {shown ? <EyeOff size={13} className="text-slate-400" /> : <Eye size={13} className="text-slate-400" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Approve + Role Modal ── */}
      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background:'rgba(0,0,0,0.80)', backdropFilter:'blur(12px)', WebkitBackdropFilter:'blur(12px)' }}>
          <div className="w-full sm:max-w-sm overflow-hidden"
            style={{
              background:'rgba(255,255,255,0.07)',
              backdropFilter:'blur(56px)', WebkitBackdropFilter:'blur(56px)',
              border:'1px solid rgba(255,255,255,0.14)',
              boxShadow:'0 32px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)',
              borderRadius:'28px 28px 28px 28px',
            }}>
            {/* shimmer */}
            <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.40),transparent)' }} />

            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ background:'linear-gradient(135deg,rgba(16,185,129,0.22),rgba(5,150,105,0.12))', border:'1px solid rgba(16,185,129,0.30)', color:'#34d399' }}>
                  {approveModal.name?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-bold text-sm truncate">{realName(approveModal.name)}</p>
                  <p className="text-slate-500 text-[11px] truncate">{approveModal.email}</p>
                </div>
              </div>
              <button onClick={() => setApproveModal(null)}
                className="w-8 h-8 flex items-center justify-center rounded-xl flex-shrink-0"
                style={{ background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.10)', WebkitTapHighlightColor:'transparent' }}>
                <X size={15} className="text-slate-400" />
              </button>
            </div>

            <div className="px-5 pb-5 space-y-4">
              {/* Role picker label */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-2.5" style={{ color:'rgba(255,255,255,0.40)' }}>Assign Role</p>
                <div className="grid grid-cols-2 gap-2">
                  {[{val:'member',label:'Member',icon:'👤',color:'#2dd4bf',bg:'rgba(20,184,166,0.12)',border:'rgba(20,184,166,0.30)',activeBg:'rgba(20,184,166,0.20)'},
                    {val:'manager',label:'Manager',icon:'⭐',color:'#fbbf24',bg:'rgba(245,158,11,0.10)',border:'rgba(245,158,11,0.28)',activeBg:'rgba(245,158,11,0.20)'}]
                    .map(r => (
                    <button key={r.val} type="button" onClick={() => setApproveRole(r.val)}
                      className="flex flex-col items-center gap-1.5 py-3.5 rounded-2xl transition-all duration-200"
                      style={{
                        background: approveRole === r.val ? r.activeBg : r.bg,
                        border: `1.5px solid ${approveRole === r.val ? r.border : 'rgba(255,255,255,0.08)'}`,
                        boxShadow: approveRole === r.val ? `0 0 20px ${r.bg}, inset 0 1px 0 rgba(255,255,255,0.10)` : 'none',
                        WebkitTapHighlightColor:'transparent',
                      }}>
                      <span className="text-xl">{r.icon}</span>
                      <span className="text-xs font-bold" style={{ color: approveRole === r.val ? r.color : 'rgba(255,255,255,0.45)' }}>{r.label}</span>
                      {approveRole === r.val && (
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: r.color }} />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Confirm button */}
              <button onClick={confirmApprove} disabled={approveLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200"
                style={{
                  background: approveLoading ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg,rgba(16,185,129,0.28) 0%,rgba(5,150,105,0.18) 100%)',
                  border:'1px solid rgba(16,185,129,0.35)',
                  color:'#34d399',
                  boxShadow:'0 4px 20px rgba(16,185,129,0.15), inset 0 1px 0 rgba(255,255,255,0.08)',
                  WebkitTapHighlightColor:'transparent',
                }}>
                <CheckCircle size={15} strokeWidth={2.5} />
                {approveLoading ? 'Approving…' : `Approve as ${approveRole === 'member' ? 'Member' : 'Manager'}`}
              </button>
            </div>

            <div style={{ height:1, background:'linear-gradient(90deg,transparent,rgba(16,185,129,0.25),transparent)' }} />
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl p-5 space-y-4" style={modalGlass}>
            <h2 className="font-bold text-white">Delete Member?</h2>
            <p className="text-slate-400 text-sm">
              Permanently delete <span className="text-white font-medium">{realName(deleteConfirm.name)}</span>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => hardDelete(deleteConfirm._id)} className="btn-danger flex-1">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
