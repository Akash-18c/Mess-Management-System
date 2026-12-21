const SphereDefs = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true">
    <defs>
      <clipPath id="sc"><circle cx="100" cy="100" r="100" /></clipPath>
      <radialGradient id="lt" cx=".35" cy=".28" r=".85">
        <stop offset="0" stopColor="#fff0d2" stopOpacity=".3" />
        <stop offset=".35" stopColor="#fff0d2" stopOpacity=".04" />
        <stop offset=".7" stopColor="#000" stopOpacity=".45" />
        <stop offset="1" stopColor="#000" stopOpacity=".88" />
      </radialGradient>
      <radialGradient id="gl" cx=".3" cy=".22" r=".3">
        <stop offset="0" stopColor="#fff" stopOpacity=".22" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>

      <filter id="wood" filterUnits="userSpaceOnUse" x="-40" y="-40"
        width="280" height="280" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.010 0.075"
          numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix"
          values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.13 0.31 0.16 0.34 0.15 0.32 0.14" />
          <feFuncG type="table" tableValues="0.12 0.28 0.15 0.31 0.14 0.29 0.13" />
          <feFuncB type="table" tableValues="0.08 0.19 0.10 0.21 0.09 0.2 0.09" />
        </feComponentTransfer>
      </filter>

      <filter id="woodRing" filterUnits="userSpaceOnUse" x="-40" y="-40"
        width="280" height="280" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.022 0.022"
          numOctaves="2" seed="3" result="n" />
        <feColorMatrix in="n" type="matrix"
          values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.13 0.32 0.15 0.35 0.14 0.33 0.13 0.3" />
          <feFuncG type="table" tableValues="0.12 0.29 0.14 0.32 0.13 0.3 0.12 0.27" />
          <feFuncB type="table" tableValues="0.08 0.2 0.09 0.22 0.08 0.2 0.08 0.18" />
        </feComponentTransfer>
      </filter>

      <g id="sphA" clipPath="url(#sc)">
        <g transform="rotate(20 100 100)">
          <rect x="-40" y="-40" width="280" height="280" filter="url(#wood)" />
        </g>
        <circle cx="100" cy="100" r="100" fill="url(#lt)" />
        <circle cx="100" cy="100" r="100" fill="url(#gl)" />
      </g>
      <g id="sphC" clipPath="url(#sc)">
        <g transform="rotate(-55 100 100)">
          <rect x="-40" y="-40" width="280" height="280" filter="url(#wood)" />
        </g>
        <circle cx="100" cy="100" r="100" fill="url(#lt)" />
        <circle cx="100" cy="100" r="100" fill="url(#gl)" />
      </g>
      <g id="sphR" clipPath="url(#sc)">
        <rect x="-40" y="-40" width="280" height="280" filter="url(#woodRing)" />
        <circle cx="100" cy="100" r="100" fill="url(#lt)" />
        <circle cx="100" cy="100" r="100" fill="url(#gl)" />
      </g>
    </defs>
  </svg>
);

const Sphere = ({ id, className }) => (
  <svg viewBox="0 0 200 200"
    className={`absolute aspect-square drop-shadow-[0_20px_28px_rgba(0,0,0,0.75)] ${className}`}>
    <use href={`#${id}`} />
  </svg>
);

function CenterLeaf() {
  return (
    <svg
      viewBox="0 0 260 340"
      className="absolute"
      style={{
        width: 'clamp(180px, 28vw, 320px)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%) rotate(-12deg)',
        opacity: 0.13,
        filter: 'drop-shadow(0 0 32px rgba(34,197,94,0.35))',
      }}
      aria-hidden="true"
    >
      <defs>
        {/* leaf surface texture */}
        <filter id="leafTex" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.045 0.08" numOctaves="4" seed="12" result="noise" />
          <feColorMatrix in="noise" type="saturate" values="0" result="gray" />
          <feBlend in="SourceGraphic" in2="gray" mode="multiply" result="blended" />
          <feComposite in="blended" in2="SourceGraphic" operator="in" />
        </filter>
        <linearGradient id="leafGrad" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="30%" stopColor="#4ade80" />
          <stop offset="65%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id="leafShine" x1="0.2" y1="0.05" x2="0.55" y2="0.5">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stemGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>
      </defs>

      {/* main leaf body — realistic ovate shape */}
      <path
        d="M130 18
           C160 28, 218 70, 228 130
           C238 185, 210 248, 175 282
           C158 300, 140 318, 130 322
           C120 318, 102 300, 85 282
           C50 248, 22 185, 32 130
           C42 70, 100 28, 130 18 Z"
        fill="url(#leafGrad)"
        filter="url(#leafTex)"
      />
      {/* specular shine on upper-left */}
      <path
        d="M130 18
           C160 28, 218 70, 228 130
           C238 185, 210 248, 175 282
           C158 300, 140 318, 130 322
           C120 318, 102 300, 85 282
           C50 248, 22 185, 32 130
           C42 70, 100 28, 130 18 Z"
        fill="url(#leafShine)"
      />

      {/* midrib */}
      <path d="M130 22 Q128 170 130 320" stroke="#15803d" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.7" />

      {/* lateral veins — left side */}
      <path d="M129 80  Q100 88  68 100"  stroke="#15803d" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d="M129 115 Q96  122  58 128"  stroke="#15803d" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.50" />
      <path d="M129 152 Q98  158  62 158"  stroke="#15803d" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.45" />
      <path d="M129 190 Q102 196  72 192"  stroke="#15803d" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.40" />
      <path d="M129 228 Q108 234  88 228"  stroke="#15803d" strokeWidth="1.0" fill="none" strokeLinecap="round" opacity="0.35" />
      <path d="M129 262 Q114 268  98 262"  stroke="#15803d" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.30" />

      {/* lateral veins — right side */}
      <path d="M131 80  Q160 88  192 100" stroke="#15803d" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d="M131 115 Q164 122  202 128" stroke="#15803d" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.50" />
      <path d="M131 152 Q162 158  198 158" stroke="#15803d" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.45" />
      <path d="M131 190 Q158 196  188 192" stroke="#15803d" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.40" />
      <path d="M131 228 Q152 234  172 228" stroke="#15803d" strokeWidth="1.0" fill="none" strokeLinecap="round" opacity="0.35" />
      <path d="M131 262 Q146 268  162 262" stroke="#15803d" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.30" />

      {/* stem */}
      <path d="M130 322 Q130 334 130 340" stroke="url(#stemGrad)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function LoginBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070b0a]">
      <SphereDefs />
      <Sphere id="sphA" className="w-[51%] -left-[22%] bottom-[4%]" />
      <Sphere id="sphR" className="w-[27%] -right-[7%] top-[21%]" />
      <Sphere id="sphC" className="w-[31%] -right-[16%] top-[55%]" />
      <Sphere id="sphA" className="w-[10%] -left-[4%] top-[44%]" />
      <Sphere id="sphC" className="w-[18%] left-[42%] bottom-[5%]" />
      <CenterLeaf />
    </div>
  );
}
