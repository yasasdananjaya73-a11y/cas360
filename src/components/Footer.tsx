import { Facebook, Instagram, Linkedin, MessageCircle, Youtube } from 'lucide-react';
import type { PageRoute, SiteContentConfig } from '../types/casmura.ts';
import { buildRoutePath } from '../services/casmuraApi.ts';
import { BrandMark } from './BrandMark.tsx';

interface FooterProps {
  siteContent: SiteContentConfig;
  onNavigate: (page: PageRoute) => void;
  onOpenCookieSettings?: () => void;
}

const FOOTER_LINKS: Array<{ label: string; page: PageRoute }> = [
  { label: 'Home', page: 'home' },
  { label: 'Products', page: 'products' },
  { label: 'Case Studies', page: 'case-studies' },
  { label: 'Automation', page: 'automation' },
  { label: 'Contact', page: 'contact' },
];

export function Footer({ siteContent, onNavigate, onOpenCookieSettings }: FooterProps) {
  const socialLink = (url: string | undefined, fallbackPage: PageRoute) =>
    url && url.trim().startsWith('http')
      ? { href: url.trim(), target: '_blank', rel: 'noopener noreferrer' }
      : {
          href: buildRoutePath(fallbackPage),
          onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
            e.preventDefault();
            onNavigate(fallbackPage);
          },
        };

  return (
    <footer className="bg-[#00214A] text-white border-t border-[#C5A15B]/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            aria-label="Casmura Contract Home"
          >
            <BrandMark variant="dark" />
          </a>

          <nav
            aria-label="Footer Navigation"
            className="w-full md:w-auto flex flex-nowrap sm:flex-wrap items-center justify-between sm:justify-start gap-x-2.5 sm:gap-x-7 gap-y-2 text-[12px] sm:text-sm text-white/85 overflow-x-auto casmura-hide-scrollbar"
          >
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.page}
                href={buildRoutePath(item.page)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.page);
                }}
                className="py-1 hover:text-[#C5A15B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${siteContent.whatsappNumber}?text=Hello%20Casmura%20Contract%2C%20I%20would%20like%20to%20discuss%20a%20hospitality%20shading%20project.`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Casmura Contract"
              className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-[#C5A15B] hover:border-[#C5A15B]/80 transition-all duration-200 hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              {...socialLink(siteContent.linkedinUrl, 'contact')}
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-[#C5A15B] hover:border-[#C5A15B]/80 transition-all duration-200 hover:-translate-y-0.5"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              {...socialLink(siteContent.facebookUrl, 'contact')}
              aria-label="Facebook"
              className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-[#C5A15B] hover:border-[#C5A15B]/80 transition-all duration-200 hover:-translate-y-0.5"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              {...socialLink(siteContent.instagramUrl, 'contact')}
              aria-label="Instagram"
              className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-[#C5A15B] hover:border-[#C5A15B]/80 transition-all duration-200 hover:-translate-y-0.5"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              {...socialLink(siteContent.youtubeUrl, 'contact')}
              aria-label="YouTube"
              className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-[#C5A15B] hover:border-[#C5A15B]/80 transition-all duration-200 hover:-translate-y-0.5"
            >
              <Youtube className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col lg:flex-row items-center justify-between gap-2.5 lg:gap-4 text-xs text-white/75">
          <p className="text-center lg:text-left">
            © 2026 Casmura Contract · Subsidiary of {siteContent.trustSubsidiary}. All rights reserved.
          </p>
          <p className="text-center text-white/75">
            Website Design &amp; Development by{' '}
            <span className="text-white/95 font-medium">360 Management (Pvt) Ltd</span>
          </p>
          {onOpenCookieSettings && (
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="text-white/80 hover:text-[#C5A15B] underline underline-offset-4 decoration-white/35 hover:decoration-[#C5A15B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cookie Settings
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
