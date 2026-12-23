import React from 'react';
import {
  BookOpen,
  Bus,
  Droplets,
  FlaskConical,
  Laptop,
  Monitor,
  Music,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { FacilityAccent, FacilityIconKey } from '../types/publicSite';

export const FACILITY_ICON_MAP: Record<FacilityIconKey, React.ComponentType<{ className?: string }>> = {
  monitor: Monitor,
  laptop: Laptop,
  flask: FlaskConical,
  book: BookOpen,
  trophy: Trophy,
  bus: Bus,
  shield: ShieldCheck,
  droplets: Droplets,
  music: Music,
  sparkles: Sparkles,
};

export const FACILITY_ACCENT_STYLES: Record<
  FacilityAccent,
  { badge: string; gradient: string; softBg: string; text: string; ring: string }
> = {
  blue: {
    badge: 'bg-gradient-to-br from-[#2563EB] to-blue-700',
    gradient: 'from-[#2563EB] via-blue-500 to-indigo-600',
    softBg: 'bg-blue-500/10 dark:bg-blue-500/20',
    text: 'text-[#2563EB] dark:text-blue-300',
    ring: 'hover:shadow-blue-500/20',
  },
  indigo: {
    badge: 'bg-gradient-to-br from-indigo-500 to-[#4F46E5]',
    gradient: 'from-indigo-500 via-[#4F46E5] to-[#7C3AED]',
    softBg: 'bg-indigo-500/10 dark:bg-indigo-500/20',
    text: 'text-indigo-600 dark:text-indigo-300',
    ring: 'hover:shadow-indigo-500/20',
  },
  violet: {
    badge: 'bg-gradient-to-br from-[#7C3AED] to-purple-600',
    gradient: 'from-[#7C3AED] via-purple-600 to-fuchsia-600',
    softBg: 'bg-violet-500/10 dark:bg-violet-500/20',
    text: 'text-[#7C3AED] dark:text-violet-300',
    ring: 'hover:shadow-violet-500/20',
  },
  amber: {
    badge: 'bg-gradient-to-br from-[#F5B942] to-amber-600',
    gradient: 'from-[#F5B942] via-amber-500 to-orange-500',
    softBg: 'bg-amber-500/14 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'hover:shadow-amber-500/20',
  },
  emerald: {
    badge: 'bg-gradient-to-br from-emerald-500 to-green-600',
    gradient: 'from-emerald-500 via-green-500 to-teal-600',
    softBg: 'bg-emerald-500/12 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'hover:shadow-emerald-500/20',
  },
  sky: {
    badge: 'bg-gradient-to-br from-sky-400 to-[#0EA5E9]',
    gradient: 'from-sky-400 via-[#0EA5E9] to-[#2563EB]',
    softBg: 'bg-sky-500/12 dark:bg-sky-500/20',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'hover:shadow-sky-500/20',
  },
  coral: {
    badge: 'bg-gradient-to-br from-[#FB7185] to-[#F97316]',
    gradient: 'from-[#FB7185] via-rose-500 to-orange-500',
    softBg: 'bg-rose-500/12 dark:bg-rose-500/20',
    text: 'text-rose-600 dark:text-rose-300',
    ring: 'hover:shadow-rose-500/20',
  },
  teal: {
    badge: 'bg-gradient-to-br from-teal-400 to-cyan-600',
    gradient: 'from-teal-400 via-teal-500 to-sky-600',
    softBg: 'bg-teal-500/12 dark:bg-teal-500/20',
    text: 'text-teal-700 dark:text-teal-300',
    ring: 'hover:shadow-teal-500/20',
  },
  pink: {
    badge: 'bg-gradient-to-br from-[#EC4899] to-pink-600',
    gradient: 'from-[#EC4899] via-pink-500 to-rose-500',
    softBg: 'bg-pink-500/12 dark:bg-pink-500/20',
    text: 'text-[#EC4899] dark:text-pink-300',
    ring: 'hover:shadow-pink-500/20',
  },
};

/**
 * Crisp editorial inline SVG artwork for facilities without custom uploaded photos yet.
 * Ensures zero broken image slots while maintaining full visual harmony with Vidya Prime.
 */
export function FacilityVisualFallback({
  icon,
  accent,
  title,
}: {
  icon: FacilityIconKey;
  accent: FacilityAccent;
  title: string;
}) {
  const styles = FACILITY_ACCENT_STYLES[accent] ?? FACILITY_ACCENT_STYLES.blue;
  const Icon = FACILITY_ICON_MAP[icon] ?? Sparkles;

  if (icon === 'bus') {
    return (
      <div
        role="img"
        aria-label={title}
        className="w-full h-full relative overflow-hidden bg-gradient-to-br from-sky-400 via-[#0EA5E9] to-[#2563EB] flex items-center justify-center"
      >
        <svg viewBox="0 0 400 260" className="w-full h-full" aria-hidden="true">
          <circle cx="330" cy="52" r="28" fill="#FDE68A" opacity="0.9" />
          <path d="M0 198 Q120 176 240 196 T400 186 L400 260 L0 260 Z" fill="#0369A1" opacity="0.45" />
          <rect x="0" y="210" width="400" height="50" fill="#0F172A" opacity="0.32" />
          <line x1="20" y1="234" x2="72" y2="234" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="24 22" opacity="0.55" />
          <line x1="120" y1="234" x2="390" y2="234" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="24 22" opacity="0.55" />
          {/* Signal waves */}
          <path d="M292 66 Q308 82 292 98" fill="none" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <path d="M304 56 Q328 82 304 108" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
          {/* GPS Pin */}
          <circle cx="272" cy="82" r="14" fill="#FFFFFF" />
          <circle cx="272" cy="82" r="6" fill="#0EA5E9" />
          {/* Yellow Indian School Bus */}
          <rect x="64" y="106" width="232" height="92" rx="18" fill="#F5B942" />
          <rect x="64" y="160" width="232" height="12" fill="#2563EB" opacity="0.9" />
          <path d="M250 106 L282 106 Q296 106 296 122 L296 154 L250 154 Z" fill="#E0F2FE" />
          <rect x="82" y="120" width="38" height="28" rx="6" fill="#E0F2FE" />
          <rect x="128" y="120" width="38" height="28" rx="6" fill="#E0F2FE" />
          <rect x="174" y="120" width="38" height="28" rx="6" fill="#E0F2FE" />
          <rect x="220" y="120" width="22" height="62" rx="4" fill="#1E3A8A" opacity="0.35" />
          <circle cx="118" cy="200" r="20" fill="#0F172A" />
          <circle cx="118" cy="200" r="9" fill="#E2E8F0" />
          <circle cx="244" cy="200" r="20" fill="#0F172A" />
          <circle cx="244" cy="200" r="9" fill="#E2E8F0" />
        </svg>
      </div>
    );
  }

  if (icon === 'shield') {
    return (
      <div
        role="img"
        aria-label={title}
        className="w-full h-full relative overflow-hidden bg-gradient-to-br from-[#FB7185] via-rose-500 to-orange-500 flex items-center justify-center"
      >
        <svg viewBox="0 0 400 260" className="w-full h-full" aria-hidden="true">
          <circle cx="200" cy="130" r="92" fill="#FFFFFF" opacity="0.12" />
          <circle cx="200" cy="130" r="64" fill="#FFFFFF" opacity="0.14" />
          {/* Camera mount & dome */}
          <rect x="64" y="70" width="24" height="12" rx="4" fill="#FFFFFF" opacity="0.9" />
          <path d="M88 76 L118 76" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.9" />
          <rect x="108" y="58" width="44" height="24" rx="6" transform="rotate(18 128 70)" fill="#FFFFFF" />
          <circle cx="144" cy="77" r="7" fill="#0F172A" />
          <polygon points="150,80 280,150 220,210 144,86" fill="#FDE68A" opacity="0.24" />
          {/* Center Shield */}
          <path
            d="M214 68 L266 86 L266 138 C266 172 242 196 214 208 C186 196 162 172 162 138 L162 86 Z"
            fill="#FFFFFF"
            opacity="0.95"
          />
          <path
            d="M196 136 L209 149 L236 120"
            fill="none"
            stroke="#E11D48"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (icon === 'droplets') {
    return (
      <div
        role="img"
        aria-label={title}
        className="w-full h-full relative overflow-hidden bg-gradient-to-br from-teal-400 via-teal-500 to-sky-600 flex items-center justify-center"
      >
        <svg viewBox="0 0 400 260" className="w-full h-full" aria-hidden="true">
          <circle cx="200" cy="130" r="96" fill="#FFFFFF" opacity="0.12" />
          <circle cx="110" cy="86" r="18" fill="#E0F2FE" opacity="0.35" />
          <circle cx="294" cy="168" r="24" fill="#E0F2FE" opacity="0.28" />
          <circle cx="300" cy="74" r="10" fill="#FFFFFF" opacity="0.55" />
          {/* Large crystal droplet */}
          <path
            d="M200 46 C200 46 142 118 142 158 C142 191 168 214 200 214 C232 214 258 191 258 158 C258 118 200 46 200 46 Z"
            fill="#FFFFFF"
            opacity="0.95"
          />
          <path
            d="M172 156 C172 174 184 188 200 188"
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Gentle wave */}
          <path d="M0 222 Q100 202 200 222 T400 222 L400 260 L0 260 Z" fill="#FFFFFF" opacity="0.22" />
        </svg>
      </div>
    );
  }

  if (icon === 'music') {
    return (
      <div
        role="img"
        aria-label={title}
        className="w-full h-full relative overflow-hidden bg-gradient-to-br from-[#EC4899] via-fuchsia-500 to-[#7C3AED] flex items-center justify-center"
      >
        <svg viewBox="0 0 400 260" className="w-full h-full" aria-hidden="true">
          <circle cx="200" cy="130" r="96" fill="#FFFFFF" opacity="0.12" />
          {/* Palette */}
          <ellipse cx="150" cy="148" rx="68" ry="50" fill="#FFFFFF" opacity="0.94" />
          <circle cx="118" cy="138" r="10" fill="#EC4899" />
          <circle cx="136" cy="116" r="10" fill="#F5B942" />
          <circle cx="164" cy="118" r="10" fill="#2563EB" />
          <circle cx="184" cy="140" r="10" fill="#10B981" />
          <circle cx="158" cy="168" r="12" fill="#EC4899" opacity="0.2" />
          {/* Music notes */}
          <path
            d="M260 66 L260 156 M260 66 L322 52 L322 142"
            stroke="#FDE68A"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="246" cy="160" r="16" fill="#FDE68A" />
          <circle cx="308" cy="146" r="16" fill="#FFFFFF" />
          <path d="M220 96 L236 86" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </svg>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={title}
      className={`w-full h-full bg-gradient-to-br ${styles.gradient} flex flex-col items-center justify-center p-6 text-white relative overflow-hidden`}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/15" />
      <div className="pointer-events-none absolute -left-8 -bottom-8 w-24 h-24 rounded-full bg-white/10" />
      <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm grid place-items-center shadow-lg">
        <Icon className="w-8 h-8 text-white" />
      </div>
    </div>
  );
}
