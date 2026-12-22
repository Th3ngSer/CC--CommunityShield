/** Decorative picture: a stilt house above the water and a rescue boat. */
export function FloodScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="262" cy="42" r="22" fill="#FDE68A" />
      <g fill="#FFFFFF" opacity="0.85">
        <ellipse cx="66" cy="38" rx="26" ry="10" />
        <ellipse cx="84" cy="30" rx="18" ry="11" />
        <ellipse cx="206" cy="30" rx="20" ry="8" />
      </g>

      {/* Palm tree */}
      <path d="M40 142c4-24 4-42 0-62" stroke="#92400E" strokeWidth="6" fill="none" />
      <g fill="#34D399">
        <path d="M40 82C26 68 14 70 6 82c12-4 22-4 34 0Z" />
        <path d="M40 82c14-14 26-12 34 0-12-4-22-4-34 0Z" />
        <path d="M40 82C34 64 40 54 52 50c-4 10-6 20-12 32Z" />
      </g>

      {/* House on stilts */}
      <g stroke="#92400E" strokeWidth="5">
        <path d="M98 116v34M122 116v34M146 116v34M170 116v34" />
      </g>
      <rect x="90" y="76" width="88" height="42" rx="3" fill="#FEF3C7" />
      <path d="M80 80 134 44l54 36Z" fill="#F97316" />
      <rect x="124" y="90" width="20" height="28" rx="2" fill="#B45309" />
      <rect x="100" y="88" width="15" height="14" rx="2" fill="#7DD3FC" />
      <rect x="153" y="88" width="15" height="14" rx="2" fill="#7DD3FC" />

      {/* Two people in a rescue boat */}
      <g>
        <circle cx="234" cy="106" r="7" fill="#FCD9B6" />
        <path d="M225 128c0-9 4-14 9-14s9 5 9 14Z" fill="#FBBF24" />
        <circle cx="258" cy="108" r="6" fill="#FCD9B6" />
        <path d="M250 128c0-8 3-13 8-13s8 5 8 13Z" fill="#34D399" />
        <path d="M204 126h84c-4 14-12 20-22 20h-40c-10 0-18-6-22-20Z" fill="#EF4444" />
        <path d="M206 132h80" stroke="#FFFFFF" strokeWidth="3" />
      </g>

      <path
        d="M0 144c20-8 40-8 60 0s40 8 60 0 40-8 60 0 40 8 60 0 40-8 80 0v36H0Z"
        fill="#38BDF8"
      />
      <path
        d="M0 158c20-7 40-7 60 0s40 7 60 0 40-7 60 0 40 7 60 0 40-7 80 0v22H0Z"
        fill="#BAE6FD"
        opacity="0.7"
      />
    </svg>
  );
}
