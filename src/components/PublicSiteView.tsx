import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_SITE_CONTENT,
  INITIAL_TESTIMONIALS,
} from '../data/seedData.ts';
import {
  buildRoutePath,
  fetchLiveCatalog,
  getEffectiveSlug,
  getPageDisplayLabel,
  parsePathnameRoute,
  type CasmuraCatalogState,
} from '../services/casmuraApi.ts';
import { applySeoToDocument, buildPageSeoConfig } from '../services/seo.ts';
import type {
  LeadType,
  PageRoute,
  ProductItem,
  ProductTaxonomyCategory,
  ProjectCaseStudy,
  TechnicalDocument,
} from '../types/casmura.ts';
import { AutomationPage } from './AutomationPage.tsx';
import { BrandLoader } from './BrandMark.tsx';
import { CaseStudiesPage } from './CaseStudiesPage.tsx';
import { ContactPage } from './ContactPage.tsx';
import { CookieConsentBanner } from './CookieConsentBanner.tsx';
import { FloatingConcierge } from './FloatingConcierge.tsx';
import { Footer } from './Footer.tsx';
import { Header } from './Header.tsx';
import { HomePage } from './HomePage.tsx';
import {
  CatalogueDownloadModal,
  ProductSpecModal,
  ProjectDetailModal,
  QuickConsultationModal,
} from './Modals.tsx';
import { ProductsPage } from './ProductsPage.tsx';

function findProductBySlug(products: ProductItem[], slug: string | null): ProductItem | null {
  if (!slug) return null;
  const target = slug.trim().toLowerCase();
  return (
    products.find(
      (p) => getEffectiveSlug(p).toLowerCase() === target || p.slug.toLowerCase() === target
    ) ?? null
  );
}

function findProjectBySlug(
  projects: ProjectCaseStudy[],
  slug: string | null
): ProjectCaseStudy | null {
  if (!slug) return null;
  const target = slug.trim().toLowerCase();
  return (
    projects.find(
      (cs) => getEffectiveSlug(cs).toLowerCase() === target || cs.slug.toLowerCase() === target
    ) ?? null
  );
}

const VALID_TAXONOMIES: Array<ProductTaxonomyCategory | 'All'> = [
  'All',
  'Indoor Curtains & Blinds',
  'Outdoor Curtains & Weather Blinds',
  'Pergolas, Tents, & Roofing Tiles',
  'Interior Decor Essentials',
];

function readInitialProductTaxonomy(): ProductTaxonomyCategory | 'All' {
  if (typeof window === 'undefined') return 'All';
  const param = new URLSearchParams(window.location.search).get('category');
  if (param && VALID_TAXONOMIES.includes(param as ProductTaxonomyCategory)) {
    return param as ProductTaxonomyCategory;
  }
  return 'All';
}

export function PublicSiteView() {
  const prefersReduced = Boolean(useReducedMotion());
  const initialRoute =
    typeof window !== 'undefined'
      ? parsePathnameRoute(window.location.pathname)
      : { page: 'home' as PageRoute, productSlug: null, caseStudySlug: null };

  const [catalog, setCatalog] = useState<CasmuraCatalogState>({
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    clients: INITIAL_CLIENTS,
    documents: INITIAL_DOCUMENTS,
    testimonials: INITIAL_TESTIMONIALS,
    siteContent: INITIAL_SITE_CONTENT,
  });

  const [currentPage] = useState<PageRoute>(initialRoute.page);
  const [activeProductTaxonomy, setActiveProductTaxonomy] = useState<
    ProductTaxonomyCategory | 'All'
  >(() => (initialRoute.page === 'products' ? readInitialProductTaxonomy() : 'All'));
  const [activeProductSlug] = useState<string | null>(initialRoute.productSlug);
  const [activeCaseStudySlug] = useState<string | null>(initialRoute.caseStudySlug);

  // Full-viewport branded Casmura ring loader shown cleanly on every browser document load
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [loadingTitle] = useState<string>(() => {
    if (initialRoute.page === 'products' && initialRoute.productSlug) {
      const matched = findProductBySlug(INITIAL_PRODUCTS, initialRoute.productSlug);
      return getPageDisplayLabel('products', matched?.title);
    }
    if (initialRoute.page === 'case-studies' && initialRoute.caseStudySlug) {
      const matched = findProjectBySlug(INITIAL_PROJECTS, initialRoute.caseStudySlug);
      return getPageDisplayLabel('case-studies', matched?.title);
    }
    return getPageDisplayLabel(initialRoute.page);
  });

  const [selectedProductModal, setSelectedProductModal] = useState<ProductItem | null>(
    null
  );
  const [selectedProjectModal, setSelectedProjectModal] =
    useState<ProjectCaseStudy | null>(null);
  const [consultationModal, setConsultationModal] = useState<{
    open: boolean;
    interest?: string;
    type?: LeadType;
  }>({ open: false });
  const [activeCatalogueDoc, setActiveCatalogueDoc] =
    useState<TechnicalDocument | null>(null);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

  // Sync live backend-managed content from Cloudflare Worker API on mount
  useEffect(() => {
    let active = true;
    const minRevealMs = prefersReduced ? 100 : 320;
    const maxWaitMs = prefersReduced ? 320 : 850;
    const startedAt = Date.now();
    let revealed = false;

    const finishInitialReveal = () => {
      if (!active || revealed) return;
      revealed = true;
      setPageLoading(false);
    };

    const maxGuardTimer = window.setTimeout(finishInitialReveal, maxWaitMs);

    fetchLiveCatalog().then((liveCatalog) => {
      if (!active) return;
      setCatalog(liveCatalog);
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, minRevealMs - elapsed);
      window.setTimeout(finishInitialReveal, remaining);
    });

    return () => {
      active = false;
      window.clearTimeout(maxGuardTimer);
    };
  }, [prefersReduced]);

  // Synchronize Google SEO metadata, OpenGraph/Twitter social cards, canonical URL, and Schema.org JSON-LD
  useEffect(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://casmura.netlify.app';
    const activeProduct =
      currentPage === 'products' && activeProductSlug
        ? findProductBySlug(catalog.products, activeProductSlug)
        : null;
    const activeProject =
      currentPage === 'case-studies' && activeCaseStudySlug
        ? findProjectBySlug(catalog.projects, activeCaseStudySlug)
        : null;

    const seo = buildPageSeoConfig({
      page: currentPage,
      origin,
      siteContent: catalog.siteContent,
      products: catalog.products,
      projects: catalog.projects,
      activeProduct,
      activeProject,
    });
    applySeoToDocument(seo, origin);
  }, [
    currentPage,
    activeProductSlug,
    activeCaseStudySlug,
    catalog.siteContent,
    catalog.products,
    catalog.projects,
  ]);

  // True multi-page navigation: triggers a real full-browser-tab document load to each page's clean URL (no .html)
  const handleNavigate = useCallback(
    (
      page: PageRoute,
      options?: {
        productTaxonomy?: ProductTaxonomyCategory | 'All';
        productSlug?: string | null;
        caseStudySlug?: string | null;
      }
    ) => {
      const nextProductSlug =
        page === 'products'
          ? options?.productSlug !== undefined
            ? options.productSlug
            : null
          : null;

      const nextCaseStudySlug =
        page === 'case-studies'
          ? options?.caseStudySlug !== undefined
            ? options.caseStudySlug
            : null
          : null;

      const routeSlug =
        page === 'products'
          ? nextProductSlug
          : page === 'case-studies'
            ? nextCaseStudySlug
            : null;

      const nextPath = buildRoutePath(page, routeSlug);
      const categoryQuery =
        page === 'products' &&
        !nextProductSlug &&
        options?.productTaxonomy &&
        options.productTaxonomy !== 'All'
          ? `?category=${encodeURIComponent(options.productTaxonomy)}`
          : '';
      const nextUrl = `${nextPath}${categoryQuery}`;

      const currentNormalized =
        window.location.pathname.length > 1
          ? window.location.pathname.replace(/\/+$/, '')
          : window.location.pathname;

      // In-page filter update if already on /products directory
      if (page === 'products' && !nextProductSlug && currentNormalized === '/products') {
        if (options?.productTaxonomy !== undefined) {
          setActiveProductTaxonomy(options.productTaxonomy);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (currentNormalized === nextPath && window.location.search === categoryQuery) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      window.location.assign(nextUrl);
    },
    []
  );

  const handleSelectProductDetail = useCallback(
    (product: ProductItem | null) => {
      if (product) {
        handleNavigate('products', {
          productTaxonomy: product.taxonomyCategory,
          productSlug: getEffectiveSlug(product),
        });
      } else {
        handleNavigate('products', {
          productTaxonomy: 'All',
          productSlug: null,
        });
      }
    },
    [handleNavigate]
  );

  const handleOpenCaseStudyPage = useCallback(
    (project: ProjectCaseStudy | null) => {
      if (project) {
        handleNavigate('case-studies', {
          caseStudySlug: getEffectiveSlug(project),
        });
      } else {
        handleNavigate('case-studies', {
          caseStudySlug: null,
        });
      }
    },
    [handleNavigate]
  );

  const openConsultation = useCallback((interest?: string, type: LeadType = 'consultation') => {
    setConsultationModal({ open: true, interest, type });
  }, []);

  const openProductQuote = useCallback((productTitle: string) => {
    setConsultationModal({ open: true, interest: productTitle, type: 'quote' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F1EC] text-[#00214A] antialiased selection:bg-[#C5A15B]/30 selection:text-[#00214A]">
      {/* Full-Viewport Branded Ring Page-Transition Overlay */}
      <AnimatePresence>
        {pageLoading && (
          <motion.div
            key="casmura-page-loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.12 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] bg-[#00214A] flex flex-col items-center justify-center p-6 text-white"
            aria-busy="true"
            aria-live="polite"
          >
            <BrandLoader
              theme="dark"
              size="lg"
              label={loadingTitle}
              sublabel="Casmura Contract · Architectural Shading"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Header
        currentPage={currentPage}
        products={catalog.products}
        onNavigate={handleNavigate}
        onOpenConsultation={() => openConsultation(undefined, 'consultation')}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            products={catalog.products}
            projects={catalog.projects}
            clients={catalog.clients}
            documents={catalog.documents}
            testimonials={catalog.testimonials}
            siteContent={catalog.siteContent}
            onNavigate={(page) => handleNavigate(page)}
            onSelectProduct={(product) => handleSelectProductDetail(product)}
            onSelectProject={handleOpenCaseStudyPage}
            onOpenConsultation={(interest) => openConsultation(interest, 'consultation')}
            onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
          />
        )}

        {currentPage === 'products' && (
          <ProductsPage
            products={catalog.products}
            documents={catalog.documents}
            siteContent={catalog.siteContent}
            activeTaxonomy={activeProductTaxonomy}
            onChangeTaxonomy={(cat) => setActiveProductTaxonomy(cat)}
            activeProductSlug={activeProductSlug}
            onSelectProductDetail={handleSelectProductDetail}
            onInquireProduct={openProductQuote}
            onBookConsultation={(interest) => openConsultation(interest, 'consultation')}
            onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
          />
        )}

        {currentPage === 'case-studies' && (
          <CaseStudiesPage
            projects={catalog.projects}
            documents={catalog.documents}
            siteContent={catalog.siteContent}
            activeCaseStudySlug={activeCaseStudySlug}
            onOpenCaseStudyPage={handleOpenCaseStudyPage}
            onInspectProjectBrief={(project) => setSelectedProjectModal(project)}
            onInquireSimilar={(title) => openConsultation(title, 'quote')}
            onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
          />
        )}

        {currentPage === 'automation' && (
          <AutomationPage
            siteContent={catalog.siteContent}
            documents={catalog.documents}
            onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
            onOpenConsultation={(interest) => openConsultation(interest, 'consultation')}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            documents={catalog.documents}
            siteContent={catalog.siteContent}
            onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
          />
        )}
      </main>

      <Footer
        siteContent={catalog.siteContent}
        onNavigate={(page) => handleNavigate(page)}
        onOpenCookieSettings={() => setCookieSettingsOpen(true)}
      />

      <ProductSpecModal
        product={selectedProductModal}
        masterDocument={catalog.documents[0]}
        onDownloadDocument={(doc) => setActiveCatalogueDoc(doc)}
        onClose={() => setSelectedProductModal(null)}
        onInquireProduct={openProductQuote}
      />

      <ProjectDetailModal
        project={selectedProjectModal}
        onClose={() => setSelectedProjectModal(null)}
        onInquireSimilar={(title) => openConsultation(title, 'quote')}
      />

      <QuickConsultationModal
        open={consultationModal.open}
        siteContent={catalog.siteContent}
        initialInterest={consultationModal.interest}
        initialType={consultationModal.type || 'consultation'}
        onClose={() => setConsultationModal({ open: false })}
      />

      <CatalogueDownloadModal
        document={activeCatalogueDoc}
        siteContent={catalog.siteContent}
        products={catalog.products}
        onClose={() => setActiveCatalogueDoc(null)}
      />

      <CookieConsentBanner
        forceOpenSettings={cookieSettingsOpen}
        onCloseSettings={() => setCookieSettingsOpen(false)}
      />

      <FloatingConcierge siteContent={catalog.siteContent} />
    </div>
  );
}
