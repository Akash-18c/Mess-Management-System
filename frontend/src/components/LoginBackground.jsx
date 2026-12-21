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

export default function LoginBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070b0a]">
      <SphereDefs />
      <Sphere id="sphA" className="w-[51%] -left-[22%] bottom-[4%]" />
      <Sphere id="sphR" className="w-[27%] -right-[7%] top-[21%]" />
      <Sphere id="sphC" className="w-[31%] -right-[16%] top-[55%]" />
      <Sphere id="sphA" className="w-[10%] -left-[4%] top-[44%]" />
      <Sphere id="sphC" className="w-[18%] left-[42%] bottom-[5%]" />
    </div>
  );
}
