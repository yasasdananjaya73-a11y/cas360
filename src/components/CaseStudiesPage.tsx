import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  MapPin,
  Play,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildRoutePath, getEffectiveSlug } from '../services/casmuraApi.ts';
import type {
  ProjectCaseStudy,
  SiteContentConfig,
  TechnicalDocument,
} from '../types/casmura.ts';
import {
  ARCHITECTURAL_EASE,
  EditorialReveal,
  VIEWPORT_CONFIG,
} from './ArchitecturalMotion.tsx';
import { PageHero } from './PageHero.tsx';
import { SafeImage } from './SafeImage.tsx';

interface CaseStudiesPageProps {
  projects: ProjectCaseStudy[];
  documents: TechnicalDocument[];
  siteContent: SiteContentConfig;
  activeCaseStudySlug?: string | null;
  onOpenCaseStudyPage: (project: ProjectCaseStudy | null) => void;
  onInspectProjectBrief: (project: ProjectCaseStudy) => void;
  onInquireSimilar: (title: string) => void;
  onDownloadDocument: (doc: TechnicalDocument) => void;
}

const SYSTEM_CATEGORIES: Array<'All' | 'CURTAIN' | 'INDOOR' | 'OUTDOOR' | 'PERGOLAS'> = [
  'All',
  'CURTAIN',
  'INDOOR',
  'OUTDOOR',
  'PERGOLAS',
];

function getCaseStudyNarrative(project: ProjectCaseStudy): string[] {
  if (project.narrativeParagraphs?.length) {
    return project.narrativeParagraphs;
  }
  const paragraphs = [project.shortDescription, project.challenge, project.solution]
    .map((p) => (p || '').trim())
    .filter(Boolean);
  return Array.from(new Set(paragraphs)).slice(0, 3);
}

interface GalleryCaseCardProps {
  project: ProjectCaseStudy;
  index?: number;
  prefersReduced: boolean;
  onOpenCaseStudyPage: (project: ProjectCaseStudy) => void;
  disableReveal?: boolean;
  compactMobile?: boolean;
  shouldSuppressClick?: () => boolean;
}

/**
 * Signature Dark Navy Case Study Gallery Card (Photos 3 & 5 Style).
 * Whole card is a crawlable anchor link opening the dedicated /case-studies/:slug page.
 */
function GalleryCaseCard({
  project,
  index = 0,
  prefersReduced,
  onOpenCaseStudyPage,
  disableReveal = false,
  compactMobile = false,
  shouldSuppressClick,
}: GalleryCaseCardProps) {
  const slug = getEffectiveSlug(project);
  const href = buildRoutePath('case-studies', slug);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (shouldSuppressClick?.()) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenCaseStudyPage(project);
  };

  const cardBody = (
    <a
      href={href}
      draggable={false}
      onClick={handleClick}
      className="w-full h-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#00214A] text-white border border-[#C5A15B]/25 hover:border-[#C5A15B] shadow-md hover:shadow-[0_22px_44px_-16px_rgba(0,33,74,0.45)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A15B]"
      aria-label={`Open ${project.title} case study`}
    >
      <div className="flex-1 flex flex-col">
        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-800">
          <SafeImage
            src={project.image}
            alt={`${project.title} — ${project.location}, ${project.country}`}
            draggable={false}
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
        </div>

        <div
          className={
            compactMobile
              ? 'p-3 sm:p-6 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4'
              : 'p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4'
          }
        >
          <div className={compactMobile ? 'space-y-1.5 sm:space-y-3' : 'space-y-2.5 sm:space-y-3'}>
            <div
              className={`flex items-center gap-1.5 sm:gap-2 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#C5A15B] ${
                compactMobile ? 'text-[9.5px] sm:text-[11px]' : 'text-[10.5px] sm:text-[11px]'
              }`}
            >
              <span>{project.systemCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
            </div>

            <h3
              className={`font-display font-bold text-white leading-snug group-hover:text-[#F3DFB4] transition-colors ${
                compactMobile
                  ? 'text-[13px] sm:text-xl line-clamp-2 sm:line-clamp-none'
                  : 'text-lg sm:text-xl'
              }`}
            >
              {project.title}
            </h3>

            <p
              className={`text-slate-200/90 leading-relaxed ${
                compactMobile
                  ? 'text-[11px] sm:text-sm line-clamp-2 sm:line-clamp-3 casmura-prose-justify-sm'
                  : 'text-[13px] sm:text-sm line-clamp-3 casmura-prose-justify'
              }`}
            >
              {project.shortDescription}
            </p>
          </div>

          <div
            className={`flex items-center gap-1 sm:gap-1.5 text-slate-300 pt-0.5 ${
              compactMobile ? 'text-[10px] sm:text-xs' : 'text-xs'
            }`}
          >
            <MapPin
              className={`text-[#C5A15B] shrink-0 ${
                compactMobile ? 'w-3 h-3 sm:w-3.5 sm:h-3.5' : 'w-3.5 h-3.5'
              }`}
            />
            <span className="truncate">
              {project.location}, {project.country}
            </span>
          </div>
        </div>
      </div>

      <div
        className={`border-t border-white/10 bg-[#001B3D]/70 flex items-center justify-between gap-2 ${
          compactMobile
            ? 'px-3 py-2.5 sm:px-6 sm:py-4 text-[10.5px] sm:text-xs'
            : 'px-4 sm:px-6 py-3.5 sm:py-4 text-xs'
        }`}
      >
        <span
          className={`text-slate-300 truncate ${
            compactMobile ? 'hidden sm:inline' : 'inline'
          }`}
        >
          {(project.systemsInstalled || []).join(' · ')}
        </span>
        <span className="inline-flex items-center gap-1 sm:gap-1.5 font-bold text-white group-hover:text-[#C5A15B] transition-colors shrink-0">
          <span>Read More</span>
          <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-[#C5A15B] text-[#C5A15B]" />
        </span>
      </div>
    </a>
  );

  if (disableReveal) {
    return <article className="w-full h-full flex">{cardBody}</article>;
  }

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{
        duration: 0.48,
        delay: prefersReduced ? 0 : (index % 3) * 0.06,
        ease: ARCHITECTURAL_EASE,
      }}
      className="w-full h-full flex"
    >
      {cardBody}
    </motion.article>
  );
}

interface EditorialSpotlightProps {
  project: ProjectCaseStudy;
  prefersReduced: boolean;
  onInspectProjectBrief: (project: ProjectCaseStudy) => void;
}

/**
 * Dedicated Case-Study-Wise Editorial Spotlight (Photo 4 Style).
 */
function EditorialSpotlight({
  project,
  prefersReduced,
  onInspectProjectBrief,
}: EditorialSpotlightProps) {
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const paragraphs = getCaseStudyNarrative(project);
  const gallery = useMemo(() => {
    const urls = Array.from(
      new Set([project.image, ...(project.gallery || [])].filter(Boolean))
    );
    return urls.length ? urls : [project.image];
  }, [project.image, project.gallery]);

  useEffect(() => {
    setActiveGalleryIdx(0);
  }, [project.id]);

  const currentImage = gallery[activeGalleryIdx] || project.image;

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, ease: ARCHITECTURAL_EASE }}
      className="glass-panel-light rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm border border-[#00214A]/12"
    >
      {/* Left Image Stage + Thumbnail Switcher */}
      <div className="lg:col-span-6 flex flex-col bg-slate-200">
        <div className="relative flex-1 aspect-[16/10] lg:aspect-auto min-h-[290px] sm:min-h-[360px] overflow-hidden bg-slate-200">
          <SafeImage
            src={currentImage}
            alt={`${project.title} — ${project.location}, ${project.country}`}
            priority
            className="w-full h-full object-cover"
          />
        </div>

        {gallery.length > 1 && (
          <div className="bg-white/95 border-t border-[#00214A]/10 px-4 py-3 flex items-center gap-2.5 overflow-x-auto">
            {gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveGalleryIdx(idx)}
                aria-label={`Show photograph ${idx + 1} of ${project.title}`}
                className={`w-20 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                  idx === activeGalleryIdx
                    ? 'border-[#C5A15B] opacity-100 shadow-xs'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  alt={`${project.title} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Editorial Narrative + Inspect Project Brief Modal Button */}
      <div className="lg:col-span-6 p-5 sm:p-10 flex flex-col justify-between space-y-5 sm:space-y-6 bg-white/95">
        <EditorialReveal immediate delay={0.05} direction="left" className="space-y-3 sm:space-y-3.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#8C6B2D]">
            <span>{project.systemCategory}</span>
            <span aria-hidden="true">·</span>
            <span>
              {project.location}, {project.country}
            </span>
          </div>

          <h1 className="font-display text-[22px] sm:text-3xl lg:text-[34px] font-bold text-[#00214A] leading-tight tracking-tight [text-wrap:balance]">
            {project.title}
          </h1>

          <div className="space-y-2.5 sm:space-y-3 text-[13.5px] sm:text-sm text-slate-600 leading-relaxed casmura-prose-justify">
            {paragraphs.map((para, pIdx) => (
              <p key={pIdx}>{para}</p>
            ))}
          </div>
        </EditorialReveal>

        <div className="pt-4 border-t border-[#00214A]/10 space-y-4">
          {project.systemsInstalled?.length > 0 && (
            <p className="text-xs font-medium text-slate-500 leading-relaxed casmura-prose-justify">
              {project.systemsInstalled.join(' · ')}
            </p>
          )}

          <div>
            <button
              type="button"
              onClick={() => onInspectProjectBrief(project)}
              className="inline-flex items-center gap-2 bg-[#00214A] hover:bg-[#002c61] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-md border border-[#C5A15B]/45 hover:border-[#C5A15B] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shadow-xs"
            >
              <span>Inspect Project Brief</span>
              <Play className="w-2.5 h-2.5 fill-[#C5A15B] text-[#C5A15B]" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

interface MoreCaseStudiesSliderProps {
  kicker: string;
  projects: ProjectCaseStudy[];
  prefersReduced: boolean;
  onOpenCaseStudyPage: (project: ProjectCaseStudy) => void;
}

/**
 * Horizontal Manual Slider for More Case Studies (Photos 1 & 5 Style).
 * Displays cards strictly horizontally with manual prev/next buttons and swipe/scroll—never stacks vertically.
 */
function MoreCaseStudiesSlider({
  kicker,
  projects,
  prefersReduced,
  onOpenCaseStudyPage,
}: MoreCaseStudiesSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [isMouseDragging, setIsMouseDragging] = useState(false);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
    lastDragEndedAt: 0,
  });

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(maxScroll > 8 && el.scrollLeft < maxScroll - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateScrollButtons();

    const onScroll = () => updateScrollButtons();
    el.addEventListener('scroll', onScroll, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [projects, updateScrollButtons]);

  const scrollByCards = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.getBoundingClientRect().width + 24 : el.clientWidth * 0.85;
    el.scrollBy({
      left: direction * step,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
      lastDragEndedAt: 0,
    };
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - state.startX;
    if (!state.didDrag && Math.abs(dx) > 6) {
      state.didDrag = true;
      setIsMouseDragging(true);
    }
    if (state.didDrag) {
      el.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || e.pointerType !== 'mouse') return;
    if (state.didDrag) {
      state.lastDragEndedAt = performance.now();
    }
    state.active = false;
    state.didDrag = false;
    setIsMouseDragging(false);
  };

  const shouldSuppressCardClick = useCallback(() => {
    return performance.now() - dragStateRef.current.lastDragEndedAt < 120;
  }, []);

  const hasOverflow = canScrollPrev || canScrollNext;

  // On mobile (< sm): show 2 cards side-by-side when 2+ exist, with edge peek if > 2 exist
  const mobileCardWidthClass =
    projects.length === 1
      ? 'w-full max-w-[340px]'
      : projects.length === 2
      ? 'w-[calc((100%-12px)/2)]'
      : 'w-[calc((100%-28px)/2)]';

  return (
    <section className="pb-14 sm:pb-16 lg:pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-7">
        {/* Clean Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 pb-3.5 sm:pb-4 border-b border-[#00214A]/12">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#8C6B2D]">
              {kicker}
            </p>
            <h2 className="font-display text-[22px] sm:text-3xl font-bold text-[#00214A] mt-0.5 sm:mt-1">
              More Case Studies
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <p className="text-[11.5px] sm:text-xs text-slate-600">
              Showing {projects.length} hospitality &amp; contract{' '}
              {projects.length === 1 ? 'installation' : 'installations'}
            </p>
            {projects.length > 2 && hasOverflow && (
              <span className="sm:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C6B2D] whitespace-nowrap shrink-0">
                <span>{canScrollNext ? 'Swipe for more' : 'Swipe back'}</span>
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    canScrollNext ? '' : 'rotate-180'
                  }`}
                />
              </span>
            )}
          </div>
        </div>

        {/* Horizontal Manual Slider — Subtle Frosted Controls Over Photo Zone on Desktop/Tablet Only */}
        <div className="relative">
          {canScrollPrev && (
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Slide to previous case studies"
              className="hidden sm:flex absolute left-2.5 top-[92px] md:top-[104px] lg:top-[116px] z-20 w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#00214A]/58 hover:bg-[#00214A]/92 backdrop-blur-md text-white border border-white/35 hover:border-[#C5A15B] items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer shadow-[0_10px_24px_-6px_rgba(0,20,48,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A15B]"
            >
              <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          )}

          {canScrollNext && (
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Slide to next case studies"
              className="hidden sm:flex absolute right-2.5 top-[92px] md:top-[104px] lg:top-[116px] z-20 w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#00214A]/58 hover:bg-[#00214A]/92 backdrop-blur-md text-white border border-white/35 hover:border-[#C5A15B] items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer shadow-[0_10px_24px_-6px_rgba(0,20,48,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A15B]"
            >
              <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          )}

          <div
            ref={trackRef}
            aria-label="More Case Studies horizontal gallery"
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerEnd}
            onPointerCancel={handleTrackPointerEnd}
            onPointerLeave={handleTrackPointerEnd}
            style={{ touchAction: 'pan-x pan-y', WebkitOverflowScrolling: 'touch' }}
            className={`flex gap-3 sm:gap-6 overflow-x-auto snap-x snap-proximity pb-2 sm:pb-3 casmura-hide-scrollbar select-none ${
              isMouseDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {projects.map((project, idx) => (
              <div
                key={project.id}
                className={`shrink-0 snap-start ${mobileCardWidthClass} sm:w-[330px] lg:w-[calc((100%-48px)/3)] flex`}
              >
                <GalleryCaseCard
                  project={project}
                  index={idx}
                  prefersReduced={prefersReduced}
                  onOpenCaseStudyPage={onOpenCaseStudyPage}
                  shouldSuppressClick={shouldSuppressCardClick}
                  disableReveal
                  compactMobile
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CaseStudiesPage({
  projects,
  documents,
  siteContent,
  activeCaseStudySlug = null,
  onOpenCaseStudyPage,
  onInspectProjectBrief,
  onInquireSimilar,
  onDownloadDocument,
}: CaseStudiesPageProps) {
  const [countryFilter, setCountryFilter] = useState<string>('All');
  const [systemFilter, setSystemFilter] = useState<string>('All');
  const prefersReduced = Boolean(useReducedMotion());

  // Resolve standalone Case-Wise Page when URL is /case-studies/:slug
  const activeProject = useMemo(() => {
    if (!activeCaseStudySlug) return null;
    const target = activeCaseStudySlug.toLowerCase();
    return (
      projects.find(
        (p) =>
          getEffectiveSlug(p).toLowerCase() === target ||
          (p.slug || '').toLowerCase() === target
      ) || null
    );
  }, [projects, activeCaseStudySlug]);

  const countries = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.country)))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const matched = projects.filter((p) => {
      const cOk = countryFilter === 'All' || p.country === countryFilter;
      const sOk = systemFilter === 'All' || p.systemCategory === systemFilter;
      return cOk && sOk;
    });
    return [...matched].sort(
      (a, b) => Number(Boolean(b.featuredEditorial)) - Number(Boolean(a.featuredEditorial))
    );
  }, [projects, countryFilter, systemFilter]);

  const masterDoc = documents[0];

  // =========================================================================
  // VIEW A: DEDICATED CASE-STUDY-WISE PAGE (/case-studies/:slug — Photos 4 & 5)
  // =========================================================================
  if (activeProject) {
    const sameCategoryOthers = projects.filter(
      (p) => p.id !== activeProject.id && p.systemCategory === activeProject.systemCategory
    );
    const moreRelated =
      sameCategoryOthers.length > 0
        ? sameCategoryOthers
        : projects.filter((p) => p.id !== activeProject.id);

    const relatedKicker =
      sameCategoryOthers.length > 0
        ? `${activeProject.systemCategory} Showcase`
        : 'Regional Showcase';

    return (
      <div className="glass-ambient-light">
        {/* Compact Navy Architectural Breadcrumb Bar (Photo 4) */}
        <section className="bg-[#00214A] text-white border-b border-[#C5A15B]/30 py-7 sm:py-9">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <a
                href="/case-studies"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  onOpenCaseStudyPage(null);
                }}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#C5A15B] hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Hospitality Case Studies</span>
              </a>
              <p className="text-xs text-white/75">
                {activeProject.systemCategory} · {activeProject.location},{' '}
                {activeProject.country} · {activeProject.year}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {masterDoc && (
                <button
                  type="button"
                  onClick={() => onDownloadDocument(masterDoc)}
                  className="inline-flex items-center gap-2 border border-white/35 hover:border-[#C5A15B] text-white hover:text-[#C5A15B] text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-md transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Spec Catalogue</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onInquireSimilar(`Project reference: ${activeProject.title}`)
                }
                className="inline-flex items-center gap-2 bg-white hover:bg-[#F3F1EC] text-[#00214A] text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-md transition-all cursor-pointer"
              >
                <span>Request Similar Proposal</span>
                <Play className="w-2.5 h-2.5 fill-[#C5A15B] text-[#C5A15B]" />
              </button>
            </div>
          </div>
        </section>

        {/* Primary Photo-4 White Editorial Spotlight */}
        <section className="py-10 sm:py-14 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <EditorialSpotlight
              project={activeProject}
              prefersReduced={prefersReduced}
              onInspectProjectBrief={onInspectProjectBrief}
            />
          </div>
        </section>

        {/* Photo-5 Horizontal Manual Slider: More Case Studies in Same Category */}
        {moreRelated.length > 0 && (
          <MoreCaseStudiesSlider
            kicker={relatedKicker}
            projects={moreRelated}
            prefersReduced={prefersReduced}
            onOpenCaseStudyPage={(p) => onOpenCaseStudyPage(p)}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: CASE STUDIES GALLERY DIRECTORY (/case-studies — Photo 3 Style)
  // =========================================================================
  return (
    <div className="bg-white">
      {/* Case Studies Hero */}
      <PageHero
        kicker={siteContent.caseStudiesHeroKicker}
        title={siteContent.caseStudiesHeroTitle}
        description={siteContent.caseStudiesHeroDesc}
        imageSrc={siteContent.caseStudiesHeroImage || ''}
        imageAlt="Completed luxury oceanfront hospitality pavilion with floor-to-ceiling architectural drapery"
        actions={
          <>
            <button
              type="button"
              onClick={() => onInquireSimilar('Hospitality Project Quotation')}
              className="bg-white hover:bg-[#F3F1EC] text-[#00214A] text-xs font-extrabold uppercase tracking-wider px-5 py-3 rounded-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shadow-sm whitespace-nowrap"
            >
              Request a Quote
            </button>
            {masterDoc && (
              <button
                type="button"
                onClick={() => onDownloadDocument(masterDoc)}
                className="inline-flex items-center gap-2 border border-white/40 hover:border-[#C5A15B] bg-[#00214A]/45 text-white hover:text-[#C5A15B] text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-md transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Catalogue</span>
              </button>
            )}
          </>
        }
      />

      {/* Filter Bar (All Systems + Category Tabs + Country Selector) */}
      <section className="glass-ambient-light border-b border-[#00214A]/10 py-4 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="w-full sm:w-auto overflow-x-auto casmura-hide-scrollbar -mx-1 px-1">
            <div className="glass-tabs inline-flex flex-nowrap items-center gap-1 p-1 rounded-lg min-w-max">
              {SYSTEM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSystemFilter(cat)}
                  className={`px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    systemFilter === cat
                      ? 'bg-[#00214A] text-white shadow-sm'
                      : 'text-slate-700 hover:text-[#00214A]'
                  }`}
                >
                  {cat === 'All' ? 'All Systems' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <label htmlFor="country-select" className="text-xs font-semibold text-slate-500">
              Destination:
            </label>
            <select
              id="country-select"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-3 py-2 sm:py-1.5 text-xs font-semibold text-[#00214A] cursor-pointer"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Regions' : c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Unified Photo-3 Gallery Grid for All Systems & Every Category */}
      <section className="glass-ambient-light py-12 lg:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#00214A]/12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C6B2D]">
                {systemFilter === 'All' ? 'Regional Showcase' : `${systemFilter} Category`}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#00214A] mt-1">
                {systemFilter === 'All'
                  ? 'Hospitality Case Studies'
                  : `${systemFilter} Case Studies`}
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Showing {filteredProjects.length} hospitality &amp; contract{' '}
              {filteredProjects.length === 1 ? 'installation' : 'installations'}
            </p>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="glass-panel-light rounded-xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#00214A]">
                {projects.length === 0
                  ? 'Portfolio case studies await backend synchronization'
                  : 'No case studies match this combination'}
              </p>
              {projects.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSystemFilter('All');
                    setCountryFilter('All');
                  }}
                  className="px-4 py-2 rounded-md bg-[#00214A] text-white text-xs font-semibold cursor-pointer"
                >
                  Show All Case Studies
                </button>
              ) : (
                <p className="text-sm text-slate-600">
                  Resort and hospitality case studies will appear here automatically once connected to the Casmura content API.
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProjects.map((project, idx) => (
                <GalleryCaseCard
                  key={project.id}
                  project={project}
                  index={idx}
                  prefersReduced={prefersReduced}
                  onOpenCaseStudyPage={(p) => onOpenCaseStudyPage(p)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
