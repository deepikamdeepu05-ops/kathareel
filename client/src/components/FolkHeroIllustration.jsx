export default function FolkHeroIllustration() {
  return (
    <svg
      viewBox="0 0 460 380"
      className="w-full max-w-md mx-auto drop-shadow-lg"
      role="img"
      aria-label="Indian folk-story illustration with banyan tree, glowing oil lamp, and village storytelling"
    >
      <defs>
        <linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
        <linearGradient id="heroGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#5C3317" />
        </linearGradient>
      </defs>

      {/* Outer Folk Frame */}
      <rect x="10" y="10" width="440" height="360" rx="28" fill="url(#heroSky)" stroke="#3B1D5E" strokeWidth="8" />
      <rect x="22" y="22" width="416" height="336" rx="20" fill="none" stroke="#FFFBEB" strokeWidth="2.5" strokeDasharray="10 6" />

      {/* Warm Sun */}
      <circle cx="340" cy="95" r="52" fill="#EA580C" opacity="0.25" />
      <circle cx="340" cy="95" r="36" fill="#F59E0B" />

      {/* Distant Mysore Hills & Temple */}
      <path d="M14,250 Q120,185 230,235 T446,225 L446,356 L14,356 Z" fill="#9A3412" opacity="0.7" />
      <g transform="translate(310, 185)">
        <rect x="0" y="45" width="76" height="45" fill="#FEF3C7" stroke="#5C3317" strokeWidth="2.5" />
        <polygon points="6,45 38,4 70,45" fill="#EA580C" stroke="#5C3317" strokeWidth="2.5" />
        <circle cx="38" cy="2" r="5" fill="#FACC15" />
      </g>

      {/* Ground */}
      <rect x="14" y="265" width="432" height="95" rx="18" fill="url(#heroGround)" />

      {/* Banyan Tree */}
      <g transform="translate(115, 130)">
        <path d="M-14,150 L-8,55 Q0,30 10,55 L16,150 Z" fill="#5C3317" />
        <circle cx="0" cy="30" r="58" fill="#15803D" />
        <circle cx="-38" cy="48" r="38" fill="#166534" />
        <circle cx="38" cy="48" r="38" fill="#22C55E" />
        <circle cx="-18" cy="18" r="7" fill="#FACC15" />
        <circle cx="22" cy="38" r="6" fill="#EA580C" />
      </g>

      {/* Storyteller's Brass Deepa (Oil Lamp) */}
      <g transform="translate(215, 240)">
        <rect x="-8" y="34" width="16" height="24" rx="3" fill="#F59E0B" stroke="#3B1D5E" strokeWidth="2" />
        <ellipse cx="0" cy="58" rx="22" ry="6" fill="#D97706" stroke="#3B1D5E" strokeWidth="2" />
        <path d="M-24,34 Q0,46 24,34 L16,26 L-16,26 Z" fill="#FBBF24" stroke="#3B1D5E" strokeWidth="2" />
        <path d="M0,4 Q10,18 0,26 Q-10,18 0,4 Z" fill="#EA580C" />
        <path d="M0,10 Q5,19 0,25 Q-5,19 0,10 Z" fill="#FEF08A" />
      </g>

      {/* Folk Reel Badge */}
      <g transform="translate(36, 36)">
        <rect x="0" y="0" width="182" height="34" rx="17" fill="#3B1D5E" />
        <text x="91" y="22" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" fontWeight="bold" fill="#FEF3C7">
          ಕಥಾ ರೀಲ್ • FOLK ART
        </text>
      </g>
    </svg>
  );
}
