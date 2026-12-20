import React from 'react';

/* Hidden SVG filter — rendered once, referenced by id */
export function GlassClearFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
      <defs>
        <filter id="liquid-glass" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="3" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="blurred" />
          <feDisplacementMap in="SourceGraphic" in2="blurred" scale="60" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const baseStyle = {
  borderRadius: 28,
  overflow: 'hidden',
  background: 'rgba(255,255,255,0.04)',
  /* fallback for browsers without url() filter support */
  backdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
  WebkitBackdropFilter: 'blur(2px) saturate(1.6) brightness(1.1)',
  border: '1px solid rgba(255,255,255,0.35)',
  boxShadow: [
    'inset 0 1px 1px rgba(255,255,255,0.6)',
    'inset 0 -1px 1px rgba(255,255,255,0.2)',
    'inset 0 0 18px rgba(255,255,255,0.08)',
    '0 12px 32px rgba(0,0,0,0.45)',
  ].join(', '),
  position: 'relative',
  fontFamily: "'Poppins', sans-serif",
};

/* Inject the @supports rule once via a <style> tag */
const STYLE_ID = 'glass-clear-supports';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
    @supports (backdrop-filter: url(#liquid-glass)) {
      .glass-clear-el {
        backdrop-filter: url(#liquid-glass) blur(2px) saturate(1.6) brightness(1.1) !important;
        -webkit-backdrop-filter: url(#liquid-glass) blur(2px) saturate(1.6) brightness(1.1) !important;
      }
    }
  `;
  document.head.appendChild(s);
}

export default function GlassClear({ children, className = '', style = {}, ...rest }) {
  return (
    <div
      className={`glass-clear-el ${className}`}
      style={{ ...baseStyle, ...style }}
      {...rest}
    >
      {/* top-left sheen overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          background: 'linear-gradient(135deg, rgba(255,255,255,0.20), transparent 40%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      {/* content sits above sheen */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}
