import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { computeMarqueeDurationSeconds } from '../services/casmuraApi.ts';
import type { ClientLogo } from '../types/casmura.ts';
import { ArchitecturalRule, EditorialReveal } from './ArchitecturalMotion.tsx';

export interface MarqueeLogoItem {
  id: string;
  name: string;
  src?: string;
  subtitle?: string;
}

const DEFAULT_CLIENT_LOGOS: MarqueeLogoItem[] = [
  { id: 'soneva-fushi', name: 'Soneva Fushi', src: '/assets/clients/soneva-fushi.png' },
  { id: 'niva-kuramathi', name: 'Niva Kuramathi Maldives', src: '/assets/clients/niva-kuramathi.png' },
  { id: 'le-meridien', name: 'Le Méridien Maldives Resort & Spa', src: '/assets/clients/le-meridien.png' },
  { id: 'cinnamon-dhonveli', name: 'Cinnamon Dhonveli Maldives', src: '/assets/clients/cinnamon-dhonveli.png' },
  { id: 'outrigger-maldives', name: 'Outrigger Maldives Maafushivaru Resort', src: '/assets/clients/outrigger-maldives.png' },
  { id: 'anantara-kihavah', name: 'Anantara Kihavah Maldives Villas', src: '/assets/clients/anantara-kihavah.png' },
  { id: 'centara-grand', name: 'Centara Grand Lagoon Maldives', src: '/assets/clients/centara-grand.png' },
  { id: 'conrad-maldives', name: 'Conrad Maldives Rangali Island', src: '/assets/clients/conrad-maldives.png' },
];

// Constant luxury scroll speeds in pixels/second — never accelerates when more logos are added
const ROW_ONE_SPEED_PX_PER_SEC = 95;
const ROW_TWO_SPEED_PX_PER_SEC = 82;

interface ClientLogoMarqueeProps {
  clients?: ClientLogo[];
  heading?: string;
  subheading?: string;
}

function LogoTrackGroup({
  logos,
  ariaHidden = false,
  measureRef,
}: {
  logos: MarqueeLogoItem[];
  ariaHidden?: boolean;
  measureRef?: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={measureRef}
      className="flex items-center shrink-0 gap-10 sm:gap-14 lg:gap-16 pr-10 sm:pr-14 lg:pr-16"
      aria-hidden={ariaHidden || undefined}
    >
      {logos.map((logo) => (
        <div
          key={logo.id}
          className="shrink-0 flex items-center justify-center w-[132px] sm:w-[158px] lg:w-[178px] h-[54px] sm:h-[62px] lg:h-[68px] px-2 transition-transform duration-200 hover:scale-[1.04]"
        >
          {logo.src ? (
            <img
              src={logo.src}
              alt={ariaHidden ? '' : logo.name}
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full w-auto h-auto object-contain select-none"
            />
          ) : (
            <div className="text-center px-2">
              <span className="block font-display text-sm font-bold text-[#00214A] tracking-wide truncate max-w-[155px]">
                {logo.name}
              </span>
              {logo.subtitle && (
                <span className="block text-[9px] uppercase tracking-[0.16em] text-slate-500 truncate max-w-[155px]">
                  {logo.subtitle}
                </span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function ClientLogoMarquee({
  clients,
  heading = 'OUR VALUED CLIENTS',
  subheading = 'Building lasting partnerships through quality, precision and architectural excellence.',
}: ClientLogoMarqueeProps) {
  const [touchPaused, setTouchPaused] = useState(false);
  const trackGroupRef = useRef<HTMLDivElement | null>(null);

  const normalizedLogos: MarqueeLogoItem[] =
    clients && clients.length > 0
      ? clients.map((c) => ({
          id: c.id,
          name: c.name,
          src: c.logoSrc,
          subtitle: c.subtitle,
        }))
      : DEFAULT_CLIENT_LOGOS;

  // Ensure smooth seamless looping even with fewer than 6 uploaded client logos
  const paddedLogos: MarqueeLogoItem[] =
    normalizedLogos.length >= 6
      ? normalizedLogos
      : [
          ...normalizedLogos,
          ...normalizedLogos.map((l, idx) => ({ ...l, id: `${l.id}-dup-${idx}` })),
        ];

  const half = Math.max(1, Math.floor(paddedLogos.length / 2));
  const rowTwoLogos: MarqueeLogoItem[] = [
    ...paddedLogos.slice(half),
    ...paddedLogos.slice(0, half),
  ];

  // Fallback width estimate (~230px per logo slot) until ResizeObserver measures exact pixel width
  const [trackWidthPx, setTrackWidthPx] = useState<number>(() => paddedLogos.length * 230);

  useEffect(() => {
    const el = trackGroupRef.current;
    if (!el) return;

    const updateWidth = () => {
      const measured = el.getBoundingClientRect().width;
      if (measured > 0) {
        setTrackWidthPx(measured);
      }
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [paddedLogos.length]);

  const rowOneDurationSec = computeMarqueeDurationSeconds(
    trackWidthPx,
    ROW_ONE_SPEED_PX_PER_SEC
  );
  const rowTwoDurationSec = computeMarqueeDurationSeconds(
    trackWidthPx,
    ROW_TWO_SPEED_PX_PER_SEC
  );

  const marqueeStyle = {
    '--marquee-duration-left': `${rowOneDurationSec}s`,
    '--marquee-duration-right': `${rowTwoDurationSec}s`,
  } as CSSProperties;

  return (
    <section
      aria-labelledby="valued-clients-heading"
      className="bg-[#F3F1EC] py-10 sm:py-12 lg:py-14 border-b border-[#00214A]/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-8">
          <EditorialReveal delay={0}>
            <h2
              id="valued-clients-heading"
              className="font-display text-lg sm:text-2xl lg:text-[28px] font-bold text-[#00214A] tracking-[0.06em] uppercase [text-wrap:balance]"
            >
              {heading}
            </h2>
          </EditorialReveal>
          <ArchitecturalRule className="w-14 h-[1.5px] bg-[#C5A15B] mx-auto" />
          <EditorialReveal delay={0.1}>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {subheading}
            </p>
          </EditorialReveal>
        </div>

        {/* Clean Architectural Glass Marquee Surface with Constant-Velocity Motion */}
        <EditorialReveal delay={0.16}>
          <div
            style={marqueeStyle}
            onTouchStart={() => setTouchPaused(true)}
            onTouchEnd={() => setTouchPaused(false)}
            onTouchCancel={() => setTouchPaused(false)}
            className={`marquee-container relative bg-white/95 rounded-2xl border border-[#00214A]/10 shadow-[0_16px_38px_-18px_rgba(0,33,74,0.12)] py-5 sm:py-6 space-y-4 sm:space-y-5 overflow-hidden touch-pan-y ${
              touchPaused ? 'marquee-paused' : ''
            }`}
          >
            {/* Left & Right Soft Edge Fades */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-white via-white/85 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-white via-white/85 to-transparent"
              aria-hidden="true"
            />

            {/* Row 1: Right-to-Left Constant-Velocity Infinite Loop */}
            <div className="marquee-track-row overflow-hidden">
              <div className="marquee-track-left flex w-max items-center">
                <LogoTrackGroup logos={paddedLogos} measureRef={trackGroupRef} />
                <LogoTrackGroup logos={paddedLogos} ariaHidden />
              </div>
            </div>

            {/* Row 2: Left-to-Right Alternating Constant-Velocity Infinite Loop */}
            <div className="marquee-track-row overflow-hidden">
              <div className="marquee-track-right flex w-max items-center">
                <LogoTrackGroup logos={rowTwoLogos} />
                <LogoTrackGroup logos={rowTwoLogos} ariaHidden />
              </div>
            </div>

            {/* Reduced-Motion Accessible Static Grid */}
            <div className="marquee-reduced-grid hidden flex-wrap items-center justify-center gap-8 px-6">
              {normalizedLogos.map((logo) => (
                <div
                  key={`static-${logo.id}`}
                  className="flex items-center justify-center w-[150px] h-[64px] p-2"
                >
                  {logo.src ? (
                    <img
                      src={logo.src}
                      alt={logo.name}
                      referrerPolicy="no-referrer"
                      className="max-w-full max-h-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <span className="font-display text-sm font-bold text-[#00214A]">
                      {logo.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
