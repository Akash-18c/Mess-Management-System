import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * GlassSelect — a fully custom glass-styled dropdown.
 *
 * Props:
 *   value       — current selected value (string)
 *   onChange    — (value: string) => void
 *   options     — [{ value, label, sub?, icon?, disabled? }]
 *   placeholder — string shown when nothing selected
 *   accent      — hex/rgba color for highlight (default teal)
 *   disabled    — bool
 *   required    — bool (for form validation hint only)
 */
export default function GlassSelect({
  value,
  onChange,
  options = [],
  placeholder = '— Select —',
  accent = '#2dd4bf',
  disabled = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [dropStyle, setDropStyle] = useState({});
  const triggerRef = useRef(null);
  const listRef    = useRef(null);

  // Close on outside click / touch
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (
        triggerRef.current && !triggerRef.current.contains(e.target) &&
        listRef.current    && !listRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
    };
  }, [open]);

  const toggle = () => {
    if (disabled) return;
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 260;
      setDropStyle({
        position: 'fixed',
        left: Math.max(8, rect.left),
        width: Math.min(rect.width, window.innerWidth - 16),
        zIndex: 9999,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      });
    }
    setOpen(o => !o);
  };

  const selected = options.find(o => o.value === value);

  return (
    <div className={`relative ${className}`} ref={triggerRef}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={toggle}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm"
        style={{
          background: open
            ? 'rgba(255,255,255,0.09)'
            : 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: open
            ? `1px solid ${accent}90`
            : '1px solid rgba(255,255,255,0.14)',
          boxShadow: open
            ? `0 0 0 3px ${accent}20, inset 0 1px 0 rgba(255,255,255,0.10)`
            : 'inset 0 1px 0 rgba(255,255,255,0.07)',
          color: selected ? '#fff' : '#64748b',
          transition: 'all 0.15s ease',
          WebkitTapHighlightColor: 'transparent',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {selected?.icon && (
            <span className="flex-shrink-0">{selected.icon}</span>
          )}
          <span className="truncate text-left leading-tight">
            {selected ? selected.label : placeholder}
          </span>
          {selected?.sub && (
            <span className="text-[10px] text-slate-500 truncate hidden sm:block">
              {selected.sub}
            </span>
          )}
        </div>
        <ChevronDown
          size={14}
          className="flex-shrink-0 transition-transform duration-200"
          style={{
            color: open ? accent : '#64748b',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Dropdown list — rendered via fixed positioning so it's never clipped */}
      {open && (
        <div
          ref={listRef}
          style={{
            ...dropStyle,
            background: 'rgba(7,12,26,0.98)',
            backdropFilter: 'blur(48px)',
            WebkitBackdropFilter: 'blur(48px)',
            border: `1px solid ${accent}45`,
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: `0 24px 64px rgba(0,0,0,0.85), 0 0 0 1px ${accent}15`,
          }}
        >
          {/* Header accent line */}
          <div style={{
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accent}80, transparent)`,
          }} />

          <div
            className="overflow-y-auto"
            style={{ maxHeight: 240, scrollbarWidth: 'thin', scrollbarColor: '#1e2d4a transparent' }}
          >
            {options.length === 0 && (
              <p className="text-center text-xs text-slate-600 py-5">No options available</p>
            )}
            {options.map((opt, i) => {
              const isSel = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => { if (!opt.disabled) { onChange(opt.value); setOpen(false); } }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left"
                  style={{
                    background: isSel ? `${accent}18` : 'transparent',
                    borderLeft: isSel ? `2px solid ${accent}` : '2px solid transparent',
                    borderBottom: i < options.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    color: opt.disabled ? '#334155' : isSel ? accent : '#cbd5e1',
                    cursor: opt.disabled ? 'not-allowed' : 'pointer',
                    WebkitTapHighlightColor: 'transparent',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => { if (!isSel && !opt.disabled) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                  onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
                >
                  {opt.icon && <span className="flex-shrink-0">{opt.icon}</span>}
                  <div className="flex-1 min-w-0">
                    <span className="block truncate font-medium">{opt.label}</span>
                    {opt.sub && (
                      <span className="block text-[10px] text-slate-500 truncate mt-0.5">{opt.sub}</span>
                    )}
                  </div>
                  {isSel && <Check size={12} style={{ color: accent, flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
