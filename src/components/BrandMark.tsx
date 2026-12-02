import type { ClientLogo } from '../types/casmura.ts';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export const CASMURA_LOGO_BLUE_PATH = '/assets/logo/Blue_4fcd6f0e.png';
export const CASMURA_LOGO_WHITE_PATH = '/assets/logo/White_f9ce6da0.png';
export const CASMURA_ICON_RING_PATH = '/assets/logo/White_f9ce6da20_82c85856.png';

export function BrandMark({ variant = 'light', className = '' }: BrandMarkProps) {
  const src = variant === 'dark' ? CASMURA_LOGO_WHITE_PATH : CASMURA_LOGO_BLUE_PATH;

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src={src}
        alt="Casmura Contract"
        width={708}
        height={142}
        decoding="async"
        draggable={false}
        className="h-8 sm:h-9 w-auto object-contain"
      />
    </span>
  );
}

interface BrandLoaderProps {
  label?: string;
  sublabel?: string;
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Branded Casmura circular ring loading indicator for studio screen & tab transitions.
 */
export function BrandLoader({
  label = 'Loading...',
  sublabel,
  theme = 'light',
  size = 'md',
}: BrandLoaderProps) {
  const dim = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-12 h-12';
  const ringDim = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-14 h-14' : 'w-16 h-16';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-[#00214A]';
  const textSecondary = theme === 'dark' ? 'text-white/65' : 'text-slate-500';

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-4 select-none"
    >
      <div className={`relative ${ringDim} flex items-center justify-center`}>
        <span
          className="absolute inset-0 rounded-full border-2 border-[#C5A15B]/20 border-t-[#C5A15B] animate-spin"
          aria-hidden="true"
        />
        <span
          className="absolute inset-1.5 rounded-full bg-[#C5A15B]/10 animate-pulse"
          aria-hidden="true"
        />
        <img
          src={CASMURA_ICON_RING_PATH}
          alt="Casmura Loading"
          width={64}
          height={64}
          draggable={false}
          className={`relative z-10 ${dim} object-contain animate-[spin_3.2s_linear_infinite] drop-shadow-xs`}
        />
      </div>
      <div className="text-center space-y-1">
        <p className={`text-xs font-extrabold uppercase tracking-[0.18em] ${textPrimary}`}>
          {label}
        </p>
        {sublabel && <p className={`text-[11px] font-medium ${textSecondary}`}>{sublabel}</p>}
      </div>
    </div>
  );
}

export function ClientLogoCard({ client }: { client: ClientLogo }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-5 border border-[#00214A]/12 rounded-lg bg-white hover:border-[#C5A15B]/70 transition-colors min-h-[104px] text-center group">
      <span className="font-display text-base sm:text-lg font-semibold tracking-wide text-[#00214A] group-hover:text-[#8C6B2D] transition-colors">
        {client.name}
      </span>
      {client.subtitle && (
        <span className="text-[10px] font-medium tracking-[0.16em] text-slate-500 mt-1 uppercase">
          {client.subtitle}
        </span>
      )}
      <span className="text-[11px] text-slate-400 mt-1.5">{client.location}</span>
    </div>
  );
}

export function PartnerBadge({
  name,
  protocol,
}: {
  name: string;
  protocol?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-3 py-2.5 rounded-md border border-[#00214A]/12 bg-[#F3F1EC]/65 hover:bg-white hover:border-[#C5A15B]/60 transition-colors text-center">
      <span className="font-display text-sm font-bold tracking-tight text-[#00214A]">
        {name}
      </span>
      {protocol && (
        <span className="text-[10px] text-slate-500 mt-0.5">{protocol}</span>
      )}
    </div>
  );
}
