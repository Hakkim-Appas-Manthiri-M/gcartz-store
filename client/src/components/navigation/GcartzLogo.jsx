import { useId } from "react";

/**
 * GCARTZ brand mark — "Vanguard" badge
 *
 * A dark glass hexagon with a gradient rim and a bold G whose
 * terminal ends in a bright spark. Reads cleanly from 16px (favicon)
 * up to the full-screen loader.
 */
export function GcartzMark({ className = "size-9 shrink-0" }) {
  const uid = useId().replace(/:/g, "");
  const rim = `gz-rim-${uid}`;
  const body = `gz-body-${uid}`;
  const glyph = `gz-glyph-${uid}`;
  const glow = `gz-glow-${uid}`;

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <defs>
        {/* Rim: bright top-left to deep bottom-right */}
        <linearGradient id={rim} x1="8" y1="4" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9fd4ff" />
          <stop offset="0.5" stopColor="#1a8cff" />
          <stop offset="1" stopColor="#0047a3" />
        </linearGradient>

        {/* Dark glass body */}
        <linearGradient id={body} x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#16253d" />
          <stop offset="1" stopColor="#080c14" />
        </linearGradient>

        {/* G glyph */}
        <linearGradient id={glyph} x1="20" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8fc9ff" />
        </linearGradient>

        <radialGradient id={glow} cx="32" cy="30" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1a8cff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#1a8cff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hexagon */}
      <path
        d="M32 3.5 56.5 17.75v28.5L32 60.5 7.5 46.25v-28.5L32 3.5Z"
        fill={`url(#${body})`}
        stroke={`url(#${rim})`}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Inner glow + top highlight */}
      <path
        d="M32 3.5 56.5 17.75v28.5L32 60.5 7.5 46.25v-28.5L32 3.5Z"
        fill={`url(#${glow})`}
      />
      <path
        d="M13 19.5 32 8.5 51 19.5"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* G */}
      <path
        d="M43 24.2A13.5 13.5 0 1 0 45.5 33.2H32.5"
        stroke={`url(#${glyph})`}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Spark on the terminal */}
      <circle cx="43.6" cy="24.6" r="3.4" fill="#52a9ff" />
      <circle cx="43.6" cy="24.6" r="1.5" fill="#ffffff" />
    </svg>
  );
}

/**
 * Logo lock-up.
 *
 *  - compact  : mark only
 *  - tagline  : show the small "GAME STORE" line under the wordmark
 */
function GcartzLogo({ compact = false, tagline = true }) {
  return (
    <div className="group flex items-center gap-3">
      <span className="relative">
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-0 rounded-full bg-brand-500/30 blur-xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-60"
        />
        <GcartzMark className="relative size-10 shrink-0 drop-shadow-[0_4px_12px_rgba(0,116,228,0.45)] transition-transform duration-300 group-hover:scale-105" />
      </span>

      {!compact && (
        <span className="flex flex-col justify-center leading-none">
          <span className="gz-display !text-[20px] font-extrabold tracking-[0.16em] text-white">
            GCART
            <span className="bg-gradient-to-b from-brand-300 to-brand-600 bg-clip-text text-transparent">
              Z
            </span>
          </span>

          {tagline && (
            <span className="mt-1.5 hidden !text-[8px] font-semibold uppercase tracking-[0.46em] text-slate-500 sm:block">
              Game Store
            </span>
          )}
        </span>
      )}
    </div>
  );
}

export default GcartzLogo;
