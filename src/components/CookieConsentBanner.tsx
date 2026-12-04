import { Check, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

export const COOKIE_CONSENT_STORAGE_KEY = 'casmura_cookie_consent_v1';

export interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  personalisation: boolean;
  updatedAt: string;
}

interface CookieConsentBannerProps {
  forceOpenSettings?: boolean;
  onCloseSettings?: () => void;
}

function readStoredConsent(): CookiePreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics === 'boolean' && typeof parsed.personalisation === 'boolean') {
      return {
        necessary: true,
        analytics: parsed.analytics,
        personalisation: parsed.personalisation,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveConsent(prefs: CookiePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode exceptions gracefully
  }
}

export function CookieConsentBanner({
  forceOpenSettings = false,
  onCloseSettings,
}: CookieConsentBannerProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [personalisationEnabled, setPersonalisationEnabled] = useState(true);

  useEffect(() => {
    const existing = readStoredConsent();
    if (existing) {
      setAnalyticsEnabled(existing.analytics);
      setPersonalisationEnabled(existing.personalisation);
      setVisible(false);
      return;
    }

    // Show smoothly to first-time visitors right after initial brand reveal settles
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (forceOpenSettings) {
      const existing = readStoredConsent();
      if (existing) {
        setAnalyticsEnabled(existing.analytics);
        setPersonalisationEnabled(existing.personalisation);
      }
      setVisible(true);
      setSettingsOpen(true);
    }
  }, [forceOpenSettings]);

  const handleAcceptAll = () => {
    const prefs: CookiePreferences = {
      necessary: true,
      analytics: true,
      personalisation: true,
      updatedAt: new Date().toISOString(),
    };
    saveConsent(prefs);
    setAnalyticsEnabled(true);
    setPersonalisationEnabled(true);
    setSettingsOpen(false);
    setVisible(false);
    onCloseSettings?.();
  };

  const handleSaveCustom = () => {
    const prefs: CookiePreferences = {
      necessary: true,
      analytics: analyticsEnabled,
      personalisation: personalisationEnabled,
      updatedAt: new Date().toISOString(),
    };
    saveConsent(prefs);
    setSettingsOpen(false);
    setVisible(false);
    onCloseSettings?.();
  };

  const handleClosePanel = () => {
    if (readStoredConsent()) {
      setSettingsOpen(false);
      setVisible(false);
      onCloseSettings?.();
    } else {
      setSettingsOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="casmura-cookie-banner"
          role="dialog"
          aria-label="Cookie preferences notice"
          aria-live="polite"
          initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-24 left-3.5 right-3.5 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-[540px] z-[45] rounded-2xl bg-[#00214A]/95 backdrop-blur-xl text-white border border-[#C5A15B]/45 shadow-[0_24px_56px_-14px_rgba(0,33,74,0.72)] overflow-hidden"
        >
          {/* Subtle Champagne Gold Hairline Accent */}
          <div
            className="h-[2px] w-full bg-gradient-to-r from-[#C5A15B]/20 via-[#C5A15B] to-[#C5A15B]/20"
            aria-hidden="true"
          />

          <div className="p-5 sm:p-6 space-y-4">
            {!settingsOpen ? (
              <>
                <p className="text-[13px] sm:text-sm leading-relaxed text-slate-100/95 casmura-prose-justify">
                  We use cookies to offer you a better browsing experience, personalise content and
                  ads, to provide social media features and to analyse our traffic. Read about how
                  we use cookies and how you can control them by clicking Cookie Settings. You
                  consent to our cookies if you continue to use this website.
                </p>

                <div className="flex flex-wrap items-center justify-end gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="text-xs sm:text-sm font-semibold text-[#F3F1EC] hover:text-[#C5A15B] underline underline-offset-4 decoration-[#C5A15B]/75 transition-colors cursor-pointer py-1.5"
                  >
                    Cookie settings
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="px-5 py-2.5 rounded-lg bg-[#C5A15B] hover:bg-[#d1af6a] text-[#00214A] text-xs sm:text-sm font-extrabold tracking-wide shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Accept cookies
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/12">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-lg bg-[#C5A15B]/15 border border-[#C5A15B]/40 text-[#C5A15B] flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">
                        Cookie Preferences
                      </h3>
                      <p className="text-[11px] text-white/65">
                        Manage how Casmura Contract uses cookies on this browser.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClosePanel}
                    aria-label="Close cookie settings"
                    className="w-8 h-8 rounded-lg border border-white/20 hover:bg-white/10 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {/* Essential */}
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.06] border border-white/10">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
                        <span>Strictly Necessary Cookies</span>
                      </p>
                      <p className="text-[11px] text-white/65 mt-0.5">
                        Required for site navigation, inquiry forms, and core security.
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#C5A15B] shrink-0">
                      Always active
                    </span>
                  </div>

                  {/* Analytics */}
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.06] border border-white/10 cursor-pointer hover:border-[#C5A15B]/45 transition-colors">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">Analytics & Traffic</p>
                      <p className="text-[11px] text-white/65 mt-0.5">
                        Helps us understand showcase engagement and improve site speed.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={analyticsEnabled}
                      onClick={() => setAnalyticsEnabled((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        analyticsEnabled ? 'bg-[#C5A15B]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-[#00214A] shadow transition-transform ${
                          analyticsEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </label>

                  {/* Personalisation */}
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.06] border border-white/10 cursor-pointer hover:border-[#C5A15B]/45 transition-colors">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">
                        Personalisation & Social Media
                      </p>
                      <p className="text-[11px] text-white/65 mt-0.5">
                        Tailors hospitality collections and enables social sharing features.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={personalisationEnabled}
                      onClick={() => setPersonalisationEnabled((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        personalisationEnabled ? 'bg-[#C5A15B]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-[#00214A] shadow transition-transform ${
                          personalisationEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleSaveCustom}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/25 hover:border-[#C5A15B] text-xs font-bold text-white hover:text-[#C5A15B] transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="px-5 py-2 rounded-lg bg-[#C5A15B] hover:bg-[#d1af6a] text-[#00214A] text-xs font-extrabold tracking-wide transition-colors cursor-pointer"
                  >
                    Accept cookies
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
