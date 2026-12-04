import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  MapPin,
  MessageCircle,
  Play,
  Quote,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  submitFrontendInquiry,
  triggerClientSpecDownload,
} from '../services/casmuraApi.ts';
import type {
  LeadRecord,
  LeadType,
  ProductItem,
  ProjectCaseStudy,
  SiteContentConfig,
  TechnicalDocument,
} from '../types/casmura.ts';
import { SafeImage } from './SafeImage.tsx';

/**
 * Locks background page scroll and closes the active modal on Escape so there is never
 * a distracting outer browser scrollbar competing with the modal's inner scroll container.
 */
function useModalBehavior(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, onClose]);
}

function getUniqueGallery(primary: string, gallery?: string[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const url of [primary, ...(gallery || [])]) {
    const clean = (url || '').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      list.push(clean);
    }
  }
  return list.length ? list : [primary];
}

interface ProductSpecModalProps {
  product: ProductItem | null;
  masterDocument?: TechnicalDocument;
  onDownloadDocument?: (doc: TechnicalDocument) => void;
  onClose: () => void;
  onInquireProduct: (productTitle: string) => void;
}

export function ProductSpecModal({
  product,
  masterDocument,
  onDownloadDocument,
  onClose,
  onInquireProduct,
}: ProductSpecModalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useModalBehavior(Boolean(product), onClose);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product?.id]);

  const images = product ? getUniqueGallery(product.image, product.gallery) : [];
  const currentImg = images[activeImageIdx] || product?.image || '';

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="product-spec-backdrop"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#00142E]/78 backdrop-blur-md p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <motion.div
            key={product.id}
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden bg-[#F3F1EC] border border-[#C5A15B]/35 shadow-[0_32px_90px_-16px_rgba(0,18,44,0.85)]"
          >
            {/* Pinned Signature Navy Header */}
            <div className="shrink-0 bg-[#00214A] text-white px-5 sm:px-7 py-4 sm:py-5 border-b border-[#C5A15B]/30 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A15B] truncate">
                  {product.taxonomyCategory} · {product.motorization}
                </p>
                <h3
                  id="product-modal-title"
                  className="font-display text-lg sm:text-2xl font-bold text-white tracking-tight mt-1 leading-snug"
                >
                  {product.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg border border-white/20 hover:border-[#C5A15B] bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close specifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Single Sleek Scrollable Content Canvas */}
            <div className="flex-1 overflow-y-auto casmura-modal-scroll p-5 sm:p-7 space-y-6">
              {/* Interactive Gallery Stage */}
              <div className="space-y-3">
                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#001836] ring-1 ring-[#00214A]/10 shadow-sm">
                  <SafeImage
                    src={currentImg}
                    alt={`${product.title} — view ${activeImageIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                        }
                        aria-label="Previous product image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#00214A]/80 hover:bg-[#00214A] text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                        aria-label="Next product image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#00214A]/80 hover:bg-[#00214A] text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#00214A]/85 text-[#F3F1EC] text-[11px] font-mono tabular-nums border border-white/15 backdrop-blur-sm">
                        {activeImageIdx + 1} / {images.length}
                      </span>
                    </>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {images.map((imgUrl, i) => (
                      <button
                        key={imgUrl + i}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        aria-label={`View image ${i + 1} of ${product.title}`}
                        className={`w-24 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                          i === activeImageIdx
                            ? 'border-[#C5A15B] opacity-100 shadow-sm'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${product.title} thumbnail ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Architectural Summary Card */}
              <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-3 border-b border-[#00214A]/10 text-xs">
                  <div>
                    <span className="text-slate-500">Application: </span>
                    <span className="font-semibold text-[#00214A]">{product.application}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Compliance: </span>
                    <span className="font-semibold text-[#8C6B2D]">{product.flameRating}</span>
                  </div>
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 casmura-prose-justify">
                  {product.fullDescription}
                </p>
              </div>

              {/* Two-Column Options & Technical Schedule */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-3.5 shadow-xs">
                  <h4 className="text-xs font-bold text-[#00214A] uppercase tracking-[0.14em]">
                    Custom Configuration Options
                  </h4>
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    {product.customOptions.map((opt) => (
                      <li key={opt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-3.5 shadow-xs">
                  <h4 className="text-xs font-bold text-[#00214A] uppercase tracking-[0.14em]">
                    Technical Specifications
                  </h4>
                  <dl className="divide-y divide-slate-100">
                    {product.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs"
                      >
                        <dt className="text-slate-500 font-medium">{spec.label}</dt>
                        <dd className="text-[#00214A] font-semibold text-right tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>

            {/* Pinned Bottom Action Bar */}
            <div className="shrink-0 bg-white border-t border-[#00214A]/12 px-5 sm:px-7 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {masterDocument && onDownloadDocument ? (
                <button
                  type="button"
                  onClick={() => onDownloadDocument(masterDocument)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#00214A]/20 hover:border-[#C5A15B] text-[#00214A] text-xs sm:text-sm font-semibold hover:bg-[#F3F1EC] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#C5A15B]" />
                  <span>Download Spec Catalogue</span>
                </button>
              ) : (
                <span className="text-xs text-slate-500">
                  Engineered to hospitality specification tolerances.
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInquireProduct(product.title);
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#00214A] hover:bg-[#002c61] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-lg border border-[#C5A15B]/45 transition-colors cursor-pointer shadow-xs"
              >
                <span>Request Product Quote</span>
                <Play className="w-3 h-3 fill-[#C5A15B] text-[#C5A15B]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ProjectDetailModalProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  onInquireSimilar: (projectTitle: string) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onInquireSimilar,
}: ProjectDetailModalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useModalBehavior(Boolean(project), onClose);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project?.id]);

  const images = project ? getUniqueGallery(project.image, project.gallery) : [];
  const currentImg = images[activeImageIdx] || project?.image || '';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#00142E]/78 backdrop-blur-md p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden bg-[#F3F1EC] border border-[#C5A15B]/35 shadow-[0_32px_90px_-16px_rgba(0,18,44,0.85)]"
          >
            {/* Pinned Deep Navy Header with Gold Eyebrow (Matches Signature Brand Palette) */}
            <div className="shrink-0 bg-[#00214A] text-white px-5 sm:px-7 py-4 sm:py-5 border-b border-[#C5A15B]/30 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A15B] truncate">
                  {project.systemCategory} · {project.location}, {project.country} · {project.year}
                </p>
                <h3
                  id="project-modal-title"
                  className="font-display text-lg sm:text-2xl font-bold text-white tracking-tight mt-1 leading-snug"
                >
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg border border-white/20 hover:border-[#C5A15B] bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                aria-label="Close case study"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Single Sleek Custom-Scrolled Editorial Body */}
            <div className="flex-1 overflow-y-auto casmura-modal-scroll p-5 sm:p-7 space-y-6">
              {/* Interactive Architectural Gallery */}
              <div className="space-y-3">
                <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#001836] ring-1 ring-[#00214A]/10 shadow-sm">
                  <SafeImage
                    src={currentImg}
                    alt={`${project.title} — installation view ${activeImageIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                        }
                        aria-label="Previous project photograph"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#00214A]/80 hover:bg-[#00214A] text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                        aria-label="Next project photograph"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#00214A]/80 hover:bg-[#00214A] text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#00214A]/85 text-[#F3F1EC] text-[11px] font-mono tabular-nums border border-white/15 backdrop-blur-sm">
                        {activeImageIdx + 1} / {images.length}
                      </span>
                    </>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {images.map((imgUrl, i) => (
                      <button
                        key={imgUrl + i}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        aria-label={`View photograph ${i + 1} of ${project.title}`}
                        className={`w-24 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                          i === activeImageIdx
                            ? 'border-[#C5A15B] opacity-100 shadow-sm'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${project.title} thumbnail ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Clean Architectural Metadata Strip (Zero-Pill Typographic Grid) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white rounded-xl border border-[#00214A]/10 px-5 py-4 shadow-xs">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    System Category
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#00214A] mt-0.5 truncate">
                    {project.systemCategory}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Destination
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#00214A] mt-0.5 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A15B] shrink-0" />
                    <span className="truncate">{project.country}</span>
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Sector
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#00214A] mt-0.5 truncate">
                    {project.sector}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Completion
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#8C6B2D] tabular-nums mt-0.5">
                    {project.year}
                  </p>
                </div>
              </div>

              {/* Challenge & Solution Editorial Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-2.5 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C6B2D]">
                    01 · Architectural Requirement
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700 casmura-prose-justify">{project.challenge}</p>
                </div>
                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-2.5 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00214A]">
                    02 · Engineered Contract Solution
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700 casmura-prose-justify">{project.solution}</p>
                </div>
              </div>

              {/* Delivered Scope & Hardware Deployed */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-3.5 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#00214A]">
                    Delivered Scope of Work
                  </h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {project.scopeItems.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C5A15B] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-xl border border-[#00214A]/10 p-5 sm:p-6 space-y-3.5 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-[#00214A] flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-[#C5A15B]" />
                    <span>Systems & Hardware Deployed</span>
                  </h4>
                  <ul className="divide-y divide-slate-100 text-sm text-slate-700">
                    {project.systemsInstalled.map((sys) => (
                      <li key={sys} className="py-2 first:pt-0 last:pb-0">
                        {sys}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Client Feedback Block */}
              {project.clientFeedback && project.clientFeedback.trim().length > 0 && (
                <div className="rounded-xl bg-[#00214A] text-white p-5 sm:p-6 border border-[#C5A15B]/35 space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C5A15B]">
                    <Quote className="w-3.5 h-3.5" />
                    <span>Client Feedback</span>
                  </div>
                  <p className="text-sm sm:text-[15px] italic text-white/90 leading-relaxed casmura-prose-justify">
                    &ldquo;{project.clientFeedback}&rdquo;
                  </p>
                </div>
              )}
            </div>

            {/* Pinned Bottom Action Footer */}
            <div className="shrink-0 bg-white border-t border-[#00214A]/12 px-5 sm:px-7 py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                Planning a similar hospitality or private villa specification?
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInquireSimilar(`Project reference: ${project.title}`);
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#00214A] hover:bg-[#002c61] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-lg border border-[#C5A15B]/45 transition-colors cursor-pointer shadow-xs"
              >
                <span>Request Project Proposal</span>
                <Play className="w-3 h-3 fill-[#C5A15B] text-[#C5A15B]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface QuickConsultationModalProps {
  open: boolean;
  siteContent: SiteContentConfig;
  initialInterest?: string;
  initialType?: LeadType;
  onClose: () => void;
  onInquirySubmitted?: (record: LeadRecord) => void;
}

export function QuickConsultationModal({
  open,
  siteContent,
  initialInterest = '',
  initialType = 'consultation',
  onClose,
  onInquirySubmitted,
}: QuickConsultationModalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [leadType, setLeadType] = useState<LeadType>(initialType);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectLocation, setProjectLocation] = useState(
    siteContent.regionsServed[1] || 'Maldives'
  );
  const [productInterest, setProductInterest] = useState(
    initialInterest || 'Curtains & Drapery'
  );
  const [consultationDate, setConsultationDate] = useState('');
  const [consultationFormat, setConsultationFormat] = useState(
    'Virtual Technical Briefing'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleClose = () => {
    setSubmittedRef(null);
    onClose();
  };

  useModalBehavior(open, handleClose);

  useEffect(() => {
    if (open) {
      setProductInterest(initialInterest || 'Curtains & Drapery');
      setLeadType(initialType);
      setError('');
      setSubmittedRef(null);
    }
  }, [open, initialInterest, initialType]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { referenceCode, record } = await submitFrontendInquiry({
        type: leadType,
        fullName,
        companyName,
        email,
        phone,
        projectLocation,
        productInterest,
        consultationDate: leadType === 'consultation' ? consultationDate : undefined,
        consultationFormat: leadType === 'consultation' ? consultationFormat : undefined,
        message:
          message ||
          `Requested ${leadType} regarding ${productInterest} in ${projectLocation}.`,
      });
      setSubmittedRef(referenceCode);
      onInquirySubmitted?.(record);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="consultation-modal-backdrop"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#00142E]/78 backdrop-blur-md p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consultation-modal-title"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col bg-[#00214A] text-white rounded-2xl max-w-xl w-full max-h-[92vh] overflow-hidden border border-[#C5A15B]/35 shadow-[0_32px_90px_-16px_rgba(0,18,44,0.88)]"
          >
            <div className="shrink-0 px-6 py-5 border-b border-white/12 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C5A15B]">
                  Casmura Contract Estimation Desk
                </p>
                <h3 id="consultation-modal-title" className="font-display text-lg font-bold mt-0.5">
                  Book Consultation or Request Quote
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-9 h-9 rounded-lg border border-white/20 hover:border-[#C5A15B] flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto casmura-modal-scroll p-6">
              {submittedRef ? (
                <div className="py-6 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#C5A15B] mx-auto" />
                  <div className="space-y-1">
                    <h4 className="font-display text-xl font-bold">Request Logged Successfully</h4>
                    <p className="text-sm text-slate-300">
                      Reference ID:{' '}
                      <span className="font-mono text-[#C5A15B] font-semibold">
                        {submittedRef}
                      </span>
                    </p>
                  </div>
                  <p className="text-sm text-slate-300 max-w-md mx-auto">
                    Our contract estimation team has received your specification brief and will
                    respond with sampling and technical details.
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={`https://wa.me/${siteContent.whatsappNumber}?text=${encodeURIComponent(
                        `Hello Casmura Contract, I submitted inquiry ${submittedRef} for ${projectLocation}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/15 hover:bg-white/25 border border-[#C5A15B]/45 text-white text-sm font-semibold"
                    >
                      <MessageCircle className="w-4 h-4 text-[#C5A15B]" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-lg bg-white hover:bg-[#F3F1EC] text-[#00214A] text-sm font-bold cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-1.5 p-1 glass-tabs-dark rounded-lg">
                    <button
                      type="button"
                      onClick={() => setLeadType('consultation')}
                      className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        leadType === 'consultation'
                          ? 'bg-white text-[#00214A]'
                          : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      Book Consultation
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeadType('quote')}
                      className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        leadType === 'quote'
                          ? 'bg-white text-[#00214A]'
                          : 'text-slate-200 hover:text-white'
                      }`}
                    >
                      Request Project Quote
                    </button>
                  </div>

                  {error && (
                    <div className="p-3 rounded-lg bg-red-500/20 border border-red-400/40 text-xs text-red-100">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Arch. / Eng. / Mr. / Mrs."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Company / Resort
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Hospitality group or studio"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Project Location *
                      </label>
                      <select
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      >
                        {siteContent.regionsServed.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                        <option value="Other International">Other International</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Primary System Interest
                      </label>
                      <input
                        type="text"
                        value={productInterest}
                        onChange={(e) => setProductInterest(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                        Direct Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+94 77 ..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                      />
                    </div>
                  </div>

                  {leadType === 'consultation' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={consultationDate}
                          onChange={(e) => setConsultationDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                          Consultation Format
                        </label>
                        <select
                          value={consultationFormat}
                          onChange={(e) => setConsultationFormat(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                        >
                          <option>Virtual Technical Briefing</option>
                          <option>Colombo Showroom Sampling</option>
                          <option>On-Site Resort Assessment</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Project Scope & Specifications
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Mention number of rooms/villas, motorized integration needs (KNX/Somfy/Forest), and target schedule..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white text-[#00214A] text-sm focus:outline-2 focus:outline-[#C5A15B]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-lg bg-[#C5A15B] hover:bg-[#d1af6a] disabled:opacity-60 text-[#00214A] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Submitting to Estimation Desk...'
                      : leadType === 'consultation'
                      ? 'Confirm Technical Consultation'
                      : 'Submit Quote Request'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CatalogueDownloadModalProps {
  document: TechnicalDocument | null;
  siteContent?: SiteContentConfig;
  products?: ProductItem[];
  onClose: () => void;
  onLeadCaptured?: (record: LeadRecord) => void;
}

export function CatalogueDownloadModal({
  document: doc,
  siteContent,
  products,
  onClose,
  onLeadCaptured,
}: CatalogueDownloadModalProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useModalBehavior(Boolean(doc), onClose);

  useEffect(() => {
    if (doc) {
      setEmail('');
      setFullName('');
      setError('');
      setReady(false);
    }
  }, [doc]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    if (!doc) return;
    setError('');
    setSubmitting(true);
    try {
      const { record } = await submitFrontendInquiry({
        type: 'catalogue',
        fullName: fullName.trim() || 'Specification Reader',
        email: email.trim(),
        projectLocation: 'Catalogue Request',
        documentTitle: doc.title,
        fileCode: doc.fileCode,
        message: `Downloaded ${doc.title} (${doc.fileCode})`,
      });
      onLeadCaptured?.(record);
      setReady(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please enter a valid email address.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          key="catalogue-modal-backdrop"
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#00142E]/78 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalogue-download-title"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full shadow-[0_32px_90px_-16px_rgba(0,18,44,0.85)] border border-[#C5A15B]/35 overflow-hidden"
          >
            <div className="bg-[#00214A] text-white px-6 py-4 border-b border-[#C5A15B]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-[#C5A15B] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-[#C5A15B]">{doc.fileCode}</p>
                  <h3 id="catalogue-download-title" className="text-sm font-bold truncate">
                    {doc.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close catalogue download"
                className="w-8 h-8 rounded-lg border border-white/20 hover:border-[#C5A15B] flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {ready ? (
                <div className="text-center space-y-4 py-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <div className="space-y-1">
                    <h4 className="font-display text-base font-bold text-[#00214A]">
                      Your Specification Document Is Ready
                    </h4>
                    <p className="text-xs text-slate-600">
                      {doc.version} · {doc.pages} pages
                    </p>
                  </div>
                  {doc.pdfUrl ? (
                    <a
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-[#00214A] hover:bg-[#002c61] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      <Download className="w-4 h-4 text-[#C5A15B]" />
                      <span>Download PDF Document</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerClientSpecDownload(doc, siteContent, products)}
                      className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-[#00214A] hover:bg-[#002c61] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#C5A15B]" />
                      <span>Download Specification Pack</span>
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleUnlock} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Enter your corporate email to access{' '}
                    <strong className="text-[#00214A]">{doc.title}</strong> ({doc.version}).
                  </p>

                  {error && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Arch. / Eng. / Procurement Lead"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-[#00214A] focus:outline-2 focus:outline-[#C5A15B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Corporate Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-[#00214A] focus:outline-2 focus:outline-[#C5A15B]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-lg bg-[#00214A] hover:bg-[#002c61] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {submitting ? 'Preparing Document...' : 'Access & Download Spec Sheet'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
