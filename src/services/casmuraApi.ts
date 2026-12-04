import {
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_SITE_CONTENT,
  INITIAL_TESTIMONIALS,
} from '../data/seedData.ts';
import type {
  ClientLogo,
  LeadRecord,
  LeadType,
  PageRoute,
  ProductItem,
  ProjectCaseStudy,
  SiteContentConfig,
  TechnicalDocument,
  TestimonialItem,
} from '../types/casmura.ts';

export function getApiBaseUrl(overrideUrl?: string): string {
  const viteEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
  const nodeEnv = typeof process !== 'undefined' ? process.env : undefined;
  const raw = overrideUrl ?? viteEnv?.VITE_API_BASE_URL ?? nodeEnv?.VITE_API_BASE_URL ?? '';
  return raw.trim().replace(/\/+$/, '');
}

const VALID_PAGES: PageRoute[] = [
  'home',
  'products',
  'case-studies',
  'automation',
  'contact',
];

export interface ContentRow {
  type: string;
  value: string;
}

export interface CasmuraCatalogState {
  products: ProductItem[];
  projects: ProjectCaseStudy[];
  clients: ClientLogo[];
  documents: TechnicalDocument[];
  testimonials: TestimonialItem[];
  siteContent: SiteContentConfig;
}

export interface ParsedRoute {
  page: PageRoute;
  productSlug: string | null;
  caseStudySlug: string | null;
}

export function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Resolves the canonical URL slug for a product or case study, honoring custom backend slugs first.
 */
export function getEffectiveSlug(item: {
  customSlug?: string;
  slug?: string;
  title: string;
  id?: string;
}): string {
  const preferred = (item.customSlug || item.slug || '').trim();
  const normalizedPreferred = slugifyText(preferred);
  if (normalizedPreferred) return normalizedPreferred;
  const fromTitle = slugifyText(item.title || '');
  if (fromTitle) return fromTitle;
  return slugifyText(item.id || 'item') || 'item';
}

/**
 * Computes a constant-velocity CSS marquee animation duration in seconds from measured track width.
 * Guarantees the exact same visual scroll speed regardless of how many client logos are added.
 */
export function computeMarqueeDurationSeconds(
  trackWidthPx: number,
  pixelsPerSecond = 95
): number {
  const safeSpeed = Math.max(12, pixelsPerSecond);
  if (!Number.isFinite(trackWidthPx) || trackWidthPx <= 0) {
    return 24;
  }
  return Math.max(8, Number((trackWidthPx / safeSpeed).toFixed(2)));
}

/**
 * Splits pipe-delimited location/region strings into clean non-empty items without trailing separators.
 * Returns null for standard street addresses that do not use pipe delimiters.
 */
export function parsePipeDelimitedLocations(raw: string | undefined): string[] | null {
  if (!raw || !raw.includes('|')) return null;
  const items = raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
  return items.length > 1 ? items : null;
}

/**
 * Parses clean HTML5 History API pathnames (no '#' hash routing) for main, product-wise, and case-wise pages.
 */
export function parsePathnameRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/^\/+|\/+$/g, '').trim();
  if (!clean) {
    return { page: 'home', productSlug: null, caseStudySlug: null };
  }

  if (clean.startsWith('products/')) {
    const slug = decodeURIComponent(clean.slice('products/'.length).trim());
    return {
      page: 'products',
      productSlug: slug ? slugifyText(slug) || slug : null,
      caseStudySlug: null,
    };
  }

  if (clean.startsWith('case-studies/')) {
    const slug = decodeURIComponent(clean.slice('case-studies/'.length).trim());
    return {
      page: 'case-studies',
      productSlug: null,
      caseStudySlug: slug ? slugifyText(slug) || slug : null,
    };
  }

  const candidate = clean as PageRoute;
  if (VALID_PAGES.includes(candidate)) {
    return { page: candidate, productSlug: null, caseStudySlug: null };
  }

  return { page: 'home', productSlug: null, caseStudySlug: null };
}

/**
 * Builds clean pathnames without '#' fragments for browser History API navigation.
 */
export function buildRoutePath(page: PageRoute, itemSlug?: string | null): string {
  if (page === 'home') return '/';
  if (page === 'products' && itemSlug) {
    return `/products/${encodeURIComponent(itemSlug)}`;
  }
  if (page === 'case-studies' && itemSlug) {
    return `/case-studies/${encodeURIComponent(itemSlug)}`;
  }
  return `/${page}`;
}

export function getPageDisplayLabel(page: PageRoute, itemTitle?: string): string {
  if (page === 'products') {
    return itemTitle ? itemTitle : 'Products & Systems';
  }
  if (page === 'case-studies') {
    return itemTitle ? itemTitle : 'Hospitality Case Studies';
  }
  switch (page) {
    case 'automation':
      return 'Smart Automation';
    case 'contact':
      return 'Contact & Specification Desk';
    case 'home':
    default:
      return 'Casmura Contract';
  }
}

export function getPageDocumentTitle(page: PageRoute, itemTitle?: string): string {
  if (page === 'products' && itemTitle) {
    return `${itemTitle} | Casmura Contract`;
  }
  if (page === 'case-studies' && itemTitle) {
    return `${itemTitle} — Case Study | Casmura Contract`;
  }
  switch (page) {
    case 'products':
      return 'Products & Architectural Shading Systems | Casmura Contract';
    case 'case-studies':
      return 'Hospitality Case Studies | Casmura Contract';
    case 'automation':
      return 'Motorized Drapery & Smart BMS Automation | Casmura Contract';
    case 'contact':
      return 'Contact & Specification Desk | Casmura Contract';
    case 'home':
    default:
      return 'Casmura Contract — Luxury Hospitality Drapery & Architectural Shading';
  }
}

/**
 * Hydrates public website content from live key-value rows returned by the backend `/content` API.
 * Defensively ignores any reserved admin keys.
 */
export function hydrateCatalogFromContentRows(
  rows: ContentRow[],
  defaults: CasmuraCatalogState = {
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    clients: INITIAL_CLIENTS,
    documents: INITIAL_DOCUMENTS,
    testimonials: INITIAL_TESTIMONIALS,
    siteContent: INITIAL_SITE_CONTENT,
  }
): CasmuraCatalogState {
  const map = new Map<string, string>();
  for (const row of rows) {
    if (
      row &&
      typeof row.type === 'string' &&
      !row.type.startsWith('admin_auth_') &&
      typeof row.value === 'string'
    ) {
      map.set(row.type, row.value);
    }
  }

  const parsedSettings = safeJsonParse<Partial<SiteContentConfig>>(
    map.get('site_settings_json'),
    {}
  );

  const siteContent: SiteContentConfig = {
    ...defaults.siteContent,
    ...parsedSettings,
    heroHeadline:
      parsedSettings.heroHeadline ||
      map.get('hero_title') ||
      defaults.siteContent.heroHeadline,
    heroSubheadline:
      parsedSettings.heroSubheadline ||
      map.get('hero_desc') ||
      defaults.siteContent.heroSubheadline,
    heroMediaType:
      parsedSettings.heroMediaType === 'photo' || map.get('hero_media_type') === 'photo'
        ? 'photo'
        : 'video',
    heroVideoDesktop:
      parsedSettings.heroVideoDesktop ||
      map.get('hero_video') ||
      defaults.siteContent.heroVideoDesktop,
    heroVideoMobile:
      parsedSettings.heroVideoMobile ||
      map.get('hero_video_mobile') ||
      parsedSettings.heroVideoDesktop ||
      map.get('hero_video') ||
      defaults.siteContent.heroVideoMobile,
    heroImageDesktop:
      parsedSettings.heroImageDesktop ||
      map.get('hero_image_desktop') ||
      parsedSettings.heroPosterImage ||
      map.get('hero_poster') ||
      defaults.siteContent.heroPosterImage,
    heroImageMobile:
      parsedSettings.heroImageMobile ||
      map.get('hero_image_mobile') ||
      parsedSettings.heroImageDesktop ||
      map.get('hero_image_desktop') ||
      parsedSettings.heroPosterImage ||
      map.get('hero_poster') ||
      defaults.siteContent.heroPosterImage,
    heroPosterImage:
      parsedSettings.heroPosterImage ||
      map.get('hero_poster') ||
      defaults.siteContent.heroPosterImage,
    productsHeroImage:
      parsedSettings.productsHeroImage ||
      map.get('products_hero_image') ||
      defaults.siteContent.productsHeroImage,
    caseStudiesHeroImage:
      parsedSettings.caseStudiesHeroImage ||
      map.get('case_studies_hero_image') ||
      defaults.siteContent.caseStudiesHeroImage,
    automationHeroImage:
      parsedSettings.automationHeroImage ||
      map.get('automation_hero_image') ||
      defaults.siteContent.automationHeroImage,
    contactHeroImage:
      parsedSettings.contactHeroImage ||
      map.get('contact_hero_image') ||
      defaults.siteContent.contactHeroImage,
    introHeading:
      parsedSettings.introHeading ||
      map.get('about_title') ||
      defaults.siteContent.introHeading,
    introSummary:
      parsedSettings.introSummary ||
      map.get('about_text') ||
      defaults.siteContent.introSummary,
    contactAddress:
      parsedSettings.contactAddress ||
      map.get('top_address') ||
      defaults.siteContent.contactAddress,
    contactEmail:
      parsedSettings.contactEmail ||
      map.get('contact_email') ||
      defaults.siteContent.contactEmail,
    contactPhone:
      parsedSettings.contactPhone ||
      map.get('contact_phone') ||
      defaults.siteContent.contactPhone,
    whatsappNumber:
      parsedSettings.whatsappNumber ||
      map.get('whatsapp_number') ||
      defaults.siteContent.whatsappNumber,
    regionsServed:
      Array.isArray(parsedSettings.regionsServed) && parsedSettings.regionsServed.length > 0
        ? parsedSettings.regionsServed
        : defaults.siteContent.regionsServed,
  };

  const remoteProducts = safeJsonParse<ProductItem[] | null>(map.get('products_json'), null);
  const products =
    Array.isArray(remoteProducts) && remoteProducts.length > 0
      ? remoteProducts
      : defaults.products;

  const remoteProjects = safeJsonParse<ProjectCaseStudy[] | null>(
    map.get('case_studies_json'),
    null
  );
  const projects =
    Array.isArray(remoteProjects) && remoteProjects.length > 0
      ? remoteProjects
      : defaults.projects;

  const remoteClients = safeJsonParse<ClientLogo[] | null>(map.get('clients_json'), null);
  const clients =
    Array.isArray(remoteClients) && remoteClients.length > 0
      ? remoteClients
      : defaults.clients;

  const remoteDocs = safeJsonParse<TechnicalDocument[] | null>(
    map.get('documents_json'),
    null
  );
  let documents =
    Array.isArray(remoteDocs) && remoteDocs.length > 0 ? remoteDocs : defaults.documents;

  const masterSpecPdf = map.get('spec_sheet_pdf');
  if (masterSpecPdf && documents.length > 0 && !documents[0].pdfUrl) {
    documents = documents.map((doc, idx) =>
      idx === 0 ? { ...doc, pdfUrl: masterSpecPdf } : doc
    );
  }

  const remoteTestimonials = safeJsonParse<TestimonialItem[] | null>(
    map.get('testimonials_json'),
    null
  );
  const testimonials = Array.isArray(remoteTestimonials)
    ? remoteTestimonials
    : defaults.testimonials;

  return {
    products,
    projects,
    clients,
    documents,
    testimonials,
    siteContent,
  };
}

/**
 * Public read-only fetch of live website content managed by Casmura Contract Studio.
 */
export async function fetchLiveCatalog(): Promise<CasmuraCatalogState> {
  const defaults: CasmuraCatalogState = {
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    clients: INITIAL_CLIENTS,
    documents: INITIAL_DOCUMENTS,
    testimonials: INITIAL_TESTIMONIALS,
    siteContent: INITIAL_SITE_CONTENT,
  };

  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    return defaults;
  }

  try {
    const res = await fetch(`${apiBase}/content`);
    if (!res.ok) throw new Error('Unable to load website content.');
    const rows = (await res.json()) as ContentRow[];
    if (!Array.isArray(rows)) throw new Error('Invalid content response.');
    return hydrateCatalogFromContentRows(rows, defaults);
  } catch {
    return defaults;
  }
}

/**
 * Triggers a clean browser download for a technical specification pack when no external PDF URL is attached.
 */
export function triggerClientSpecDownload(
  doc: TechnicalDocument,
  siteContent: SiteContentConfig = INITIAL_SITE_CONTENT,
  products: ProductItem[] = INITIAL_PRODUCTS
): void {
  if (doc.pdfUrl) {
    const a = document.createElement('a');
    a.href = doc.pdfUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  const content = [
    '====================================================================',
    'CASMURA CONTRACT — ARCHITECTURAL & HOSPITALITY SPECIFICATION SHEET',
    `Subsidiary of ${siteContent.trustSubsidiary}`,
    '====================================================================',
    `Document Title : ${doc.title}`,
    `Reference Code : ${doc.fileCode}`,
    `Version        : ${doc.version}`,
    `Category       : ${doc.category}`,
    `Generated Date : ${new Date().toISOString().split('T')[0]}`,
    '',
    '1. OVERVIEW',
    doc.summary,
    '',
    '2. HEADQUARTERS & TECHNICAL ESTIMATION DESK',
    `Address  : ${siteContent.contactAddress}`,
    `Email    : ${siteContent.contactEmail}`,
    `Direct   : ${siteContent.contactPhone}`,
    '',
    '3. CONTRACT PRODUCT SYSTEMS SUMMARY',
    ...products.flatMap((p) => [
      `--- ${p.title} (${p.category}) ---`,
      `Application   : ${p.application}`,
      `Flame Rating  : ${p.flameRating}`,
      `Motorization  : ${p.motorization}`,
      ...p.specs.map((s) => `  • ${s.label}: ${s.value}`),
      '',
    ]),
    '====================================================================',
    '© 2026 Casmura Contract. For CAD/DWG drawings contact our technical desk.',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `${doc.fileCode || 'casmura-specification'}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export interface FrontendInquirySubmission {
  type: LeadType;
  fullName: string;
  companyName?: string;
  email: string;
  phone?: string;
  projectLocation: string;
  productInterest?: string;
  roomCount?: string;
  automationNeeded?: string;
  timeline?: string;
  consultationDate?: string;
  consultationFormat?: string;
  documentTitle?: string;
  fileCode?: string;
  message?: string;
}

/**
 * Public visitor form submission (Quotes, Consultations, General Inquiries, Catalogue Downloads).
 */
export async function submitFrontendInquiry(
  submission: FrontendInquirySubmission
): Promise<{ referenceCode: string; record: LeadRecord }> {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!submission.email || !emailRegex.test(submission.email.trim())) {
    throw new Error('Please provide a valid corporate email address.');
  }
  if (!submission.fullName.trim()) {
    throw new Error('Full Name is required.');
  }

  const referenceCode = `CAS-${new Date().getFullYear()}-${String(
    Math.floor(1000 + Math.random() * 9000)
  )}`;
  const createdAt = new Date().toISOString();
  const remoteType =
    submission.type === 'catalogue'
      ? 'pdf_download'
      : submission.type === 'consultation'
      ? 'consultation'
      : submission.type === 'inquiry'
      ? 'inquiry'
      : 'quote';

  const payload = {
    referenceCode,
    leadType: submission.type,
    name: submission.fullName.trim(),
    fullName: submission.fullName.trim(),
    company: (submission.companyName || '').trim(),
    companyName: (submission.companyName || '').trim(),
    email: submission.email.trim(),
    phone: (submission.phone || '').trim(),
    location: submission.projectLocation.trim(),
    projectLocation: submission.projectLocation.trim(),
    system: (submission.productInterest || '').trim(),
    productInterest: (submission.productInterest || '').trim(),
    roomCount: submission.roomCount || '',
    automationNeeded: submission.automationNeeded || '',
    timeline: submission.timeline || '',
    consultationDate: submission.consultationDate || '',
    consultationFormat: submission.consultationFormat || '',
    documentTitle: submission.documentTitle || '',
    fileCode: submission.fileCode || '',
    brief: (submission.message || '').trim(),
    message: (submission.message || '').trim(),
    createdAt,
  };

  const apiBase = getApiBaseUrl();
  if (!apiBase) {
    throw new Error('Backend API URL is not configured for this environment.');
  }

  const res = await fetch(`${apiBase}/forms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: remoteType,
      payload: JSON.stringify(payload),
    }),
  });

  if (!res.ok) {
    throw new Error('Unable to submit your request right now. Please try again.');
  }

  const record: LeadRecord = {
    id: `form-${remoteType}-${Date.now()}`,
    referenceCode,
    type: submission.type,
    status: 'New',
    fullName: payload.fullName,
    companyName: payload.companyName || 'Private / Hospitality Inquiry',
    email: payload.email,
    phone: payload.phone || undefined,
    projectLocation: payload.projectLocation,
    productInterest: payload.productInterest || undefined,
    roomCount: payload.roomCount || undefined,
    automationNeeded: payload.automationNeeded || undefined,
    timeline: payload.timeline || undefined,
    consultationDate: payload.consultationDate || undefined,
    consultationFormat: payload.consultationFormat || undefined,
    documentTitle: payload.documentTitle || undefined,
    fileCode: payload.fileCode || undefined,
    message: payload.message || 'Submitted via Casmura Contract website.',
    createdAt,
  };

  return { referenceCode, record };
}
