import { MessageCircle } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { SiteContentConfig } from '../types/casmura.ts';

interface FloatingConciergeProps {
  siteContent: SiteContentConfig;
}

interface ConciergePrompt {
  label: string;
  mobileLabel: string;
  whatsappText: string;
}

export const CONCIERGE_PROMPTS: ConciergePrompt[] = [
  {
    label: 'Need a bespoke shading quote?',
    mobileLabel: 'Request a quote',
    whatsappText:
      'Hello Casmura Contract, I would like to request a quote for architectural shading or drapery.',
  },
  {
    label: 'Chat with our Hospitality Desk',
    mobileLabel: 'Hospitality Desk',
    whatsappText:
      'Hello Casmura Contract, I would like to connect with your hospitality project desk.',
  },
  {
    label: 'Request fabric & motor samples',
    mobileLabel: 'Fabric samples',
    whatsappText:
      'Hello Casmura Contract, I would like to request contract fabric swatches and motorized track samples.',
  },
  {
    label: 'Planning a resort or villa project?',
    mobileLabel: 'Resort project?',
    whatsappText:
      'Hello Casmura Contract, we are planning a resort or villa shading installation and need guidance.',
  },
  {
    label: 'Book a technical consultation',
    mobileLabel: 'Consult with us',
    whatsappText:
      'Hello Casmura Contract, I would like to schedule a technical consultation for our upcoming project.',
  },
];

const INITIAL_DELAY_MS = 2400;
const VISIBLE_DURATION_DESKTOP_MS = 4800;
const VISIBLE_DURATION_MOBILE_MS = 3200;
const HIDDEN_INTERVAL_DESKTOP_MS = 6500;
const HIDDEN_INTERVAL_MOBILE_MS = 9500;

function sanitizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits || '94769262375';
}

export function FloatingConcierge({ siteContent }: FloatingConciergeProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [autoBubbleVisible, setAutoBubbleVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);

  const whatsappNumber = sanitizeWhatsappDigits(siteContent.whatsappNumber || '94769262375');
  const activePrompt = CONCIERGE_PROMPTS[promptIndex % CONCIERGE_PROMPTS.length];

  const bubbleHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    activePrompt.whatsappText
  )}`;
  const defaultWhatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hello Casmura Contract, I would like to discuss a hospitality shading or drapery project.'
  )}`;

  // Periodically glide a fresh conversation message out of the WhatsApp button and tuck it back cleanly
  useEffect(() => {
    if (prefersReduced) {
      setAutoBubbleVisible(true);
      return;
    }

    let timerId: number | undefined;
    let mounted = true;
    let cycleCount = 0;

    const showCycle = () => {
      if (!mounted) return;
      if (cycleCount > 0) {
        setPromptIndex((prev) => (prev + 1) % CONCIERGE_PROMPTS.length);
      }
      cycleCount += 1;
      const isNarrow = typeof window !== 'undefined' && window.innerWidth < 640;
      const visibleMs = isNarrow ? VISIBLE_DURATION_MOBILE_MS : VISIBLE_DURATION_DESKTOP_MS;
      const hiddenMs = isNarrow ? HIDDEN_INTERVAL_MOBILE_MS : HIDDEN_INTERVAL_DESKTOP_MS;

      setAutoBubbleVisible(true);
      timerId = window.setTimeout(() => {
        if (!mounted) return;
        setAutoBubbleVisible(false);
        timerId = window.setTimeout(showCycle, hiddenMs);
      }, visibleMs);
    };

    timerId = window.setTimeout(showCycle, INITIAL_DELAY_MS);

    return () => {
      mounted = false;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [prefersReduced]);

  const showBubble = autoBubbleVisible || hovered;

  return (
    <div
      className="fixed bottom-7 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5 sm:gap-3.5"
      aria-label="Direct Concierge Contact"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      {/* Periodic Animated Conversation Bubble with Compact Mobile Label */}
      <AnimatePresence mode="wait">
        {showBubble && (
          <motion.a
            key={`concierge-bubble-${promptIndex}`}
            href={bubbleHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${activePrompt.label} — Open WhatsApp`}
            initial={prefersReduced ? false : { opacity: 0, x: 22, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 18, scale: 0.92 }}
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 26,
              mass: 0.8,
            }}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            style={{ transformOrigin: 'right center' }}
            className="group relative flex items-center gap-1.5 sm:gap-2.5 bg-white/95 backdrop-blur-sm text-[#00214A] pl-2 pr-3 py-1.5 sm:pl-3 sm:pr-4 sm:py-2.5 rounded-full sm:rounded-2xl border border-[#C5A15B]/75 shadow-[0_12px_30px_-8px_rgba(0,33,74,0.38)] hover:border-[#C5A15B] hover:shadow-[0_20px_42px_-10px_rgba(0,33,74,0.54)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A15B]"
          >
            <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#00214A] text-[#C5A15B] flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
              <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </span>

            <span className="sm:hidden text-[11.5px] font-semibold text-[#00214A] tracking-[-0.01em] whitespace-nowrap">
              {activePrompt.mobileLabel}
            </span>
            <span className="hidden sm:inline text-[13px] font-semibold text-[#00214A] tracking-[-0.01em] whitespace-nowrap">
              {activePrompt.label}
            </span>

            {/* Seamless Speech Bubble Tail pointing toward the WhatsApp button */}
            <span
              aria-hidden="true"
              className="absolute -right-[5px] sm:-right-[6px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white border-t border-r border-[#C5A15B]/75 rotate-45 rounded-[2px] group-hover:border-[#C5A15B] transition-colors"
            />
          </motion.a>
        )}
      </AnimatePresence>

      {/* Animated WhatsApp Button */}
      <motion.a
        href={defaultWhatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Casmura Contract on WhatsApp"
        initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        whileHover={prefersReduced ? undefined : { scale: 1.08, y: -2 }}
        whileTap={prefersReduced ? undefined : { scale: 0.95 }}
        className="group relative inline-flex items-center justify-center w-[54px] h-[54px] sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#25D366] via-[#20BA5A] to-[#128C7E] text-white shadow-[0_12px_26px_-6px_rgba(18,140,126,0.58)] border-2 border-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] shrink-0"
      >
        {/* Subtle Animated Concentric Pulse Halo */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/55 animate-whatsapp-pulse"
        />

        {/* Crisp Official WhatsApp Glyph */}
        <svg
          viewBox="0 0 32 32"
          className="relative z-10 w-[26px] h-[26px] sm:w-7 sm:h-7 fill-current drop-shadow-xs transition-transform duration-200 group-hover:rotate-[-6deg]"
          aria-hidden="true"
        >
          <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 29l6.78-1.78a12.74 12.74 0 0 0 6.13 1.56h.01c7.06 0 12.79-5.73 12.79-12.79 0-3.42-1.33-6.63-3.75-9.05A12.71 12.71 0 0 0 16.01 3.2Zm0 23.43h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.02 1.05 1.07-3.92-.25-.4a10.57 10.57 0 0 1-1.63-5.65c0-5.86 4.77-10.63 10.64-10.63 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.87-4.77 10.63-10.63 10.63Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </motion.a>
    </div>
  );
}
