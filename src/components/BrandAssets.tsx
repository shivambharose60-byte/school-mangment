import React from 'react';

/**
 * Crest-style Vidya Prime emblem in Royal Blue -> Violet -> Pink with Gold (#F5B942) trim.
 */
export function VidyaCrestLogo({
  size = 44,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  const gradId = React.useId();
  const goldId = React.useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="52%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id={goldId} x1="12" y1="4" x2="52" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#F5B942" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Outer Crest Shield */}
      <path
        d="M32 3L55 11.5V30.5C55 44.8 45.2 55.6 32 61C18.8 55.6 9 44.8 9 30.5V11.5L32 3Z"
        fill={`url(#${gradId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Inner Hairline Shield */}
      <path
        d="M32 7.8L50.5 14.6V30.2C50.5 41.8 42.6 50.8 32 55.6C21.4 50.8 13.5 41.8 13.5 30.2V14.6L32 7.8Z"
        fill="none"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Gold Crown / Star Above Book */}
      <path
        d="M32 14L34.2 19.2L39.8 19.6L35.5 23.2L36.8 28.6L32 25.6L27.2 28.6L28.5 23.2L24.2 19.6L29.8 19.2L32 14Z"
        fill={`url(#${goldId})`}
      />
      {/* Open Book Pages */}
      <path
        d="M19.5 34.5C23.6 33.2 28 33.6 32 36.2C36 33.6 40.4 33.2 44.5 34.5V46C40.4 44.8 36 45.2 32 47.6C28 45.2 23.6 44.8 19.5 46V34.5Z"
        fill="#FFFFFF"
        fillOpacity="0.96"
      />
      <path d="M32 36.2V47.6" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" />
      {/* Subtle Laurel Arcs */}
      <path
        d="M19 25C16.5 29 16.5 34.5 17.5 39"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M45 25C47.5 29 47.5 34.5 46.5 39"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * School-themed editorial vector illustration for the Login left panel.
 */
export function SchoolHeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Illustration of Vidya Prime campus with graduation cap, books, and school bus"
    >
      <defs>
        <linearGradient id="vpIllusGlow" x1="0" y1="0" x2="420" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(245,185,66,0.08)" />
        </linearGradient>
        <linearGradient id="vpSun" x1="310" y1="24" x2="364" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F5B942" />
        </linearGradient>
        <linearGradient id="vpBus" x1="258" y1="184" x2="358" y2="222" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F5B942" />
        </linearGradient>
      </defs>

      {/* Soft Backdrop Halo */}
      <ellipse cx="210" cy="148" rx="178" ry="102" fill="url(#vpIllusGlow)" />

      {/* Warm Golden Sun */}
      <circle cx="338" cy="54" r="24" fill="url(#vpSun)" fillOpacity="0.95" />
      <circle cx="338" cy="54" r="34" fill="#F5B942" fillOpacity="0.18" />

      {/* Soft Stylized Clouds */}
      <rect x="44" y="48" width="66" height="18" rx="9" fill="#FFFFFF" fillOpacity="0.22" />
      <circle cx="64" cy="48" r="11" fill="#FFFFFF" fillOpacity="0.22" />
      <circle cx="84" cy="44" r="14" fill="#FFFFFF" fillOpacity="0.22" />

      <rect x="232" y="34" width="52" height="14" rx="7" fill="#FFFFFF" fillOpacity="0.18" />
      <circle cx="250" cy="34" r="10" fill="#FFFFFF" fillOpacity="0.18" />

      {/* Ground Platform */}
      <rect x="24" y="218" width="372" height="12" rx="6" fill="#FFFFFF" fillOpacity="0.24" />
      <rect x="52" y="232" width="316" height="5" rx="2.5" fill="#F5B942" fillOpacity="0.45" />

      {/* Left Wing Building */}
      <rect x="74" y="138" width="76" height="80" rx="8" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="88" y="154" width="18" height="22" rx="4" fill="#2563EB" fillOpacity="0.28" />
      <rect x="116" y="154" width="18" height="22" rx="4" fill="#7C3AED" fillOpacity="0.28" />
      <rect x="88" y="186" width="18" height="20" rx="4" fill="#7C3AED" fillOpacity="0.22" />
      <rect x="116" y="186" width="18" height="20" rx="4" fill="#EC4899" fillOpacity="0.26" />

      {/* Right Wing Building */}
      <rect x="270" y="138" width="76" height="80" rx="8" fill="#FFFFFF" fillOpacity="0.88" />
      <rect x="286" y="154" width="18" height="22" rx="4" fill="#0EA5E9" fillOpacity="0.3" />
      <rect x="314" y="154" width="18" height="22" rx="4" fill="#7C3AED" fillOpacity="0.26" />

      {/* Center Main Academic Hall */}
      <rect x="142" y="102" width="136" height="116" rx="10" fill="#FFFFFF" />
      {/* Pediment Roof */}
      <path d="M132 106L210 62L288 106H132Z" fill="#F5B942" />
      <path d="M148 103L210 70L272 103H148Z" fill="#FFFFFF" fillOpacity="0.32" />
      {/* Clock / Emblem Circle */}
      <circle cx="210" cy="89" r="10" fill="#151B2E" />
      <circle cx="210" cy="89" r="7.5" fill="#FFFFFF" />
      <path d="M210 85V89.5L213.5 91" stroke="#2563EB" strokeWidth="1.6" strokeLinecap="round" />

      {/* Flagpole */}
      <path d="M210 38V62" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M211 40H234L229 46L234 52H211V40Z" fill="#EC4899" />

      {/* Arched Columns & Doorway */}
      <rect x="160" y="122" width="22" height="28" rx="4" fill="#2563EB" fillOpacity="0.2" />
      <rect x="199" y="122" width="22" height="28" rx="4" fill="#7C3AED" fillOpacity="0.22" />
      <rect x="238" y="122" width="22" height="28" rx="4" fill="#EC4899" fillOpacity="0.2" />

      <path d="M188 218V180C188 167.85 197.85 158 210 158C222.15 158 232 167.85 232 180V218H188Z" fill="#2563EB" />
      <path d="M194 218V181C194 172.16 201.16 165 210 165C218.84 165 226 172.16 226 181V218H194Z" fill="#1D4ED8" />
      <line x1="210" y1="165" x2="210" y2="218" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />

      {/* Pillars */}
      <rect x="152" y="158" width="9" height="60" rx="2" fill="#E2E8F0" />
      <rect x="259" y="158" width="9" height="60" rx="2" fill="#E2E8F0" />

      {/* Stylized Trees */}
      <rect x="46" y="192" width="6" height="26" rx="3" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="49" cy="182" r="18" fill="#10B981" fillOpacity="0.92" />
      <circle cx="56" cy="176" r="12" fill="#34D399" fillOpacity="0.7" />

      <rect x="368" y="194" width="6" height="24" rx="3" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="371" cy="184" r="16" fill="#10B981" fillOpacity="0.9" />

      {/* Cute School Bus in Foreground */}
      <g>
        <rect x="260" y="188" width="92" height="26" rx="7" fill="url(#vpBus)" />
        <rect x="268" y="194" width="16" height="9" rx="2.5" fill="#151B2E" fillOpacity="0.82" />
        <rect x="288" y="194" width="16" height="9" rx="2.5" fill="#151B2E" fillOpacity="0.82" />
        <rect x="308" y="194" width="16" height="9" rx="2.5" fill="#151B2E" fillOpacity="0.82" />
        <rect x="328" y="194" width="17" height="10" rx="2.5" fill="#151B2E" fillOpacity="0.82" />
        <circle cx="278" cy="215" r="7.5" fill="#151B2E" />
        <circle cx="278" cy="215" r="3" fill="#E2E8F0" />
        <circle cx="332" cy="215" r="7.5" fill="#151B2E" />
        <circle cx="332" cy="215" r="3" fill="#E2E8F0" />
      </g>

      {/* Floating Academic Books (Left Foreground) */}
      <g>
        <rect x="82" y="198" width="52" height="10" rx="3" fill="#EC4899" />
        <rect x="88" y="189" width="46" height="9" rx="3" fill="#0EA5E9" />
        <rect x="84" y="181" width="48" height="8" rx="3" fill="#F5B942" />
      </g>

      {/* Floating Graduation Cap Accent */}
      <g transform="translate(88 76) rotate(-12)">
        <path d="M26 2L52 14L26 26L0 14L26 2Z" fill="#151B2E" stroke="#F5B942" strokeWidth="1.5" />
        <path d="M12 19V28C12 31.5 18.2 34.5 26 34.5C33.8 34.5 40 31.5 40 28V19" fill="#1E293B" />
        <path d="M46 16V30" stroke="#F5B942" strokeWidth="2" strokeLinecap="round" />
        <circle cx="46" cy="31" r="2.6" fill="#F5B942" />
      </g>

      {/* Sparkle Stars */}
      <path d="M174 36L176 42L182 44L176 46L174 52L172 46L166 44L172 42L174 36Z" fill="#FDE68A" />
      <path d="M312 100L313.5 104.5L318 106L313.5 107.5L312 112L310.5 107.5L306 106L310.5 104.5L312 100Z" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="66" cy="118" r="4" fill="#F5B942" fillOpacity="0.75" />
    </svg>
  );
}

/**
 * Reusable styled empty state matching the premium Vidya Prime design system.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  accentClass = 'from-[#2563EB] via-[#7C3AED] to-[#EC4899]',
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  accentClass?: string;
}) {
  return (
    <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
      <div
        className={`w-14 h-14 rounded-[18px] bg-gradient-to-br ${accentClass} text-white grid place-items-center mb-4 shadow-lg shadow-violet-500/20`}
      >
        <Icon className="w-6 h-6" />
      </div>
      <p className="font-display text-base font-bold text-slate-900 dark:text-white">{title}</p>
      {description && (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r ${accentClass} text-white text-xs font-semibold shadow-md vp-btn-lift cursor-pointer`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Reusable module loading skeleton with shimmer animation.
 */
export function ModuleLoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading module">
      <div className="vp-card p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-2xl vp-skeleton shrink-0" />
          <div className="space-y-2 flex-1 max-w-sm">
            <div className="h-5 w-2/3 rounded-lg vp-skeleton" />
            <div className="h-3.5 w-full rounded-lg vp-skeleton" />
          </div>
        </div>
        <div className="hidden sm:block h-10 w-36 rounded-xl vp-skeleton shrink-0" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="vp-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded vp-skeleton" />
              <div className="w-9 h-9 rounded-xl vp-skeleton" />
            </div>
            <div className="h-8 w-20 rounded-lg vp-skeleton" />
            <div className="h-3 w-32 rounded vp-skeleton" />
          </div>
        ))}
      </div>

      <div className="vp-card p-5 space-y-3">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div key={idx} className="h-12 w-full rounded-xl vp-skeleton" />
        ))}
      </div>
    </div>
  );
}

export type BadgeTone = 'green' | 'amber' | 'violet' | 'sky' | 'coral' | 'pink' | 'gold' | 'slate';

const BADGE_STYLES: Record<BadgeTone, string> = {
  green:
    'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/18 dark:text-emerald-300 dark:border-emerald-400/30',
  amber:
    'bg-amber-500/12 text-amber-800 border-amber-500/25 dark:bg-amber-500/18 dark:text-amber-300 dark:border-amber-400/30',
  violet:
    'bg-violet-500/12 text-violet-700 border-violet-500/25 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-400/30',
  sky:
    'bg-sky-500/12 text-sky-700 border-sky-500/25 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30',
  coral:
    'bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-400/30',
  pink:
    'bg-pink-500/12 text-pink-700 border-pink-500/25 dark:bg-pink-500/20 dark:text-pink-300 dark:border-pink-400/30',
  gold:
    'bg-[#F5B942]/18 text-amber-900 border-[#F5B942]/45 dark:bg-[#F5B942]/16 dark:text-[#F5B942] dark:border-[#F5B942]/40',
  slate:
    'bg-slate-500/10 text-slate-700 border-slate-500/20 dark:bg-slate-700/40 dark:text-slate-200 dark:border-slate-600/50',
};

/**
 * Clean high-contrast status badge for tables, headers, and cards.
 */
export function StatusBadge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold whitespace-nowrap ${BADGE_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
