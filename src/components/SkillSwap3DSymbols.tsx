import { useId } from 'react';

interface SymbolProps {
  className?: string;
}

/**
 * Glossy 3D Isometric SkillSwap Cube Emblem
 */
export function SkillSwapLogo3D({ className = 'h-9 w-9' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_6px_12px_rgba(255,191,69,0.28)]`}
    >
      <defs>
        <linearGradient id={`${uid}-top`} x1="12" y1="8" x2="52" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE59E" />
          <stop offset="55%" stopColor="#FFBF45" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${uid}-left`} x1="10" y1="22" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id={`${uid}-right`} x1="32" y1="26" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="48%" stopColor="#7138F5" />
          <stop offset="100%" stopColor="#241044" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="32" cy="58" rx="18" ry="4" fill="#100D27" fillOpacity="0.45" />

      {/* Top gold bevel */}
      <polygon
        points="32,8 54,20 32,32 10,20"
        fill={`url(#${uid}-top)`}
        stroke="#FFF4CC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Left violet facet */}
      <polygon
        points="10,20 32,32 32,54 10,42"
        fill={`url(#${uid}-left)`}
        stroke="#C4B5FD"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Right cyan-indigo facet */}
      <polygon
        points="54,20 32,32 32,54 54,42"
        fill={`url(#${uid}-right)`}
        stroke="#22D3EE"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Specular highlight ribbon & 3D swap emblem */}
      <path
        d="M23 20.5L32 15.5L41 20.5L32 25.5L23 20.5Z"
        fill="#FFFFFF"
        fillOpacity="0.4"
      />
      <path
        d="M21 35L26 39L21 43M43 43L38 39L43 35"
        stroke="#FFBF45"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Glossy 3D Extruded Golden Time-Credit Coin
 */
export function Coin3DSymbol({ className = 'h-10 w-10' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_6px_12px_rgba(245,158,11,0.35)]`}
    >
      <defs>
        <linearGradient id={`${uid}-rim`} x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`${uid}-face`} x1="14" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="45%" stopColor="#FFBF45" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <ellipse cx="34" cy="34" rx="21" ry="21" fill={`url(#${uid}-rim)`} />
      <circle cx="30" cy="30" r="21" fill={`url(#${uid}-face)`} stroke="#FFFBEB" strokeWidth="1.4" />
      <circle cx="30" cy="30" r="15" stroke="#92400E" strokeOpacity="0.4" strokeWidth="1.6" fill="#FFBF45" fillOpacity="0.3" />
      <path
        d="M30 19L32.8 25.4L39.8 26.1L34.5 30.8L36 37.7L30 34.1L24 37.7L25.5 30.8L20.2 26.1L27.2 25.4L30 19Z"
        fill="#FFFFFF"
        fillOpacity="0.88"
      />
    </svg>
  );
}

/**
 * Glossy 3D Skill Exchange Prism
 */
export function ExchangeCube3DSymbol({ className = 'h-10 w-10' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_6px_12px_rgba(113,56,245,0.35)]`}
    >
      <defs>
        <linearGradient id={`${uid}-a`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${uid}-b`} x1="12" y1="20" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="23" fill={`url(#${uid}-b)`} stroke="#E9D5FF" strokeOpacity="0.45" strokeWidth="1.3" />
      <ellipse cx="24" cy="20" rx="10" ry="5" transform="rotate(-24 24 20)" fill="#FFFFFF" fillOpacity="0.22" />
      <path
        d="M21 26H41M41 26L35 20M41 26L35 32M43 38H23M23 38L29 32M23 38L29 44"
        stroke={`url(#${uid}-a)`}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Glossy 3D Session Gem / Faceted Crystal
 */
export function SessionGem3DSymbol({ className = 'h-10 w-10' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_6px_12px_rgba(236,72,153,0.35)]`}
    >
      <defs>
        <linearGradient id={`${uid}-gem1`} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="50%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
        <linearGradient id={`${uid}-gem2`} x1="20" y1="12" x2="44" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <polygon
        points="20,14 44,14 54,28 32,52 10,28"
        fill={`url(#${uid}-gem1)`}
        stroke="#FBCFE8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <polygon points="20,14 44,14 39,28 25,28" fill={`url(#${uid}-gem2)`} fillOpacity="0.85" />
      <polygon points="25,28 39,28 32,52" fill="#FFFFFF" fillOpacity="0.2" />
      <path d="M26 24L30 28L38 20" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Glossy 3D Network Mentor Sphere
 */
export function MentorOrb3DSymbol({ className = 'h-10 w-10' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_6px_12px_rgba(34,211,238,0.32)]`}
    >
      <defs>
        <radialGradient id={`${uid}-orb1`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="55%" stopColor="#7138F5" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </radialGradient>
        <radialGradient id={`${uid}-orb2`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      <circle cx="27" cy="27" r="14" fill={`url(#${uid}-orb1)`} stroke="#E0E7FF" strokeOpacity="0.5" />
      <circle cx="44" cy="40" r="10" fill={`url(#${uid}-orb2)`} stroke="#FEF9C3" strokeOpacity="0.7" />
      <circle cx="22" cy="21" r="4" fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx="41" cy="36" r="2.8" fill="#FFFFFF" fillOpacity="0.55" />
    </svg>
  );
}

/**
 * Glossy 3D Metallic Leaderboard Trophy
 */
export function Trophy3DSymbol({ className = 'h-8 w-8' }: SymbolProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d drop-shadow-[0_5px_10px_rgba(255,191,69,0.4)]`}
    >
      <defs>
        <linearGradient id={`${uid}-cup`} x1="16" y1="10" x2="48" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF3C4" />
          <stop offset="50%" stopColor="#FFBF45" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M19 14H45V26C45 34.5 39 40 32 40C25 40 19 34.5 19 26V14Z"
        fill={`url(#${uid}-cup)`}
        stroke="#FFFBEB"
        strokeWidth="1.3"
      />
      <path d="M19 17H12C12 24.5 15 28 19 28M45 17H52C52 24.5 49 28 45 28" stroke="#FFBF45" strokeWidth="3" strokeLinecap="round" />
      <rect x="28" y="40" width="8" height="8" rx="2" fill="#D97706" />
      <rect x="20" y="48" width="24" height="6" rx="3" fill={`url(#${uid}-cup)`} />
      <ellipse cx="27" cy="21" rx="3" ry="6" fill="#FFFFFF" fillOpacity="0.35" />
    </svg>
  );
}

/**
 * Glossy 3D Achievement Shield Crystal
 */
export function ShieldBadge3DSymbol({
  unlocked,
  className = 'h-11 w-11',
}: SymbolProps & { unlocked: boolean }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} symbol-3d ${
        unlocked
          ? 'drop-shadow-[0_6px_12px_rgba(255,191,69,0.4)]'
          : 'opacity-75'
      }`}
    >
      <defs>
        <linearGradient id={`${uid}-shield`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={unlocked ? '#FFE59E' : '#DDD6FE'} />
          <stop offset="52%" stopColor={unlocked ? '#FFBF45' : '#A78BFA'} />
          <stop offset="100%" stopColor={unlocked ? '#EC4899' : '#6D28D9'} />
        </linearGradient>
      </defs>
      <path
        d="M32 7L51 15V31C51 43.2 42.8 52.6 32 57C21.2 52.6 13 43.2 13 31V15L32 7Z"
        fill={`url(#${uid}-shield)`}
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 7L51 15V31C51 43.2 42.8 52.6 32 57V7Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      <path
        d={
          unlocked
            ? 'M32 20L34.7 26.1L41.4 26.8L36.3 31.3L37.8 37.9L32 34.4L26.2 37.9L27.7 31.3L22.6 26.8L29.3 26.1L32 20Z'
            : 'M26 30H38V40H26V30ZM28.5 30V26.5C28.5 24.5 30 23 32 23C34 23 35.5 24.5 35.5 26.5V30'
        }
        fill={unlocked ? '#1B0D36' : 'none'}
        stroke={unlocked ? 'none' : '#1B0D36'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
