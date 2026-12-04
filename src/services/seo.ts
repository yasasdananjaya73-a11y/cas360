import type {
  PageRoute,
  ProductItem,
  ProjectCaseStudy,
  SiteContentConfig,
} from '../types/casmura.ts';
import { buildRoutePath, getEffectiveSlug } from './casmuraApi.ts';

export interface PageSeoMetadata {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  ogType: 'website' | 'product' | 'article';
  ogImage: string;
  ogImageAlt: string;
  jsonLd: Record<string, unknown>;
}

interface BuildSeoParams {
  page: PageRoute;
  origin: string;
  siteContent: SiteContentConfig;
  products: ProductItem[];
  projects: ProjectCaseStudy[];
  activeProduct?: ProductItem | null;
  activeProject?: ProjectCaseStudy | null;
}

const BRAND_NAME = 'Casmura Contract';
const DEFAULT_OG_IMAGE = '/assets/logo/Blue_4fcd6f0e.png';

function clampText(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function toAbsoluteUrl(origin: string, maybeRelative: string): string {
  const clean = (maybeRelative || '').trim();
  if (!clean) return `${origin}${DEFAULT_OG_IMAGE}`;
  if (/^https?:\/\//i.test(clean)) return clean;
  if (clean.startsWith('data:')) return `${origin}${DEFAULT_OG_IMAGE}`;
  return `${origin}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

function buildOrganizationSchema(origin: string, siteContent: SiteContentConfig) {
  const rootUrl = origin || '/';
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: BRAND_NAME,
    url: rootUrl,
    logo: toAbsoluteUrl(origin, DEFAULT_OG_IMAGE),
    parentOrganization: {
      '@type': 'Organization',
      name: siteContent.trustSubsidiary || 'Avarna Holdings',
    },
    email: siteContent.contactEmail,
    telephone: siteContent.contactPhone,
    areaServed: siteContent.regionsServed || [],
  };
}

function buildBreadcrumbs(origin: string, items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

/**
 * Automatically builds Google-ready SEO metadata (title, description, keywords, canonical,
 * OpenGraph, Twitter Cards, and Schema.org JSON-LD) for every main page, product-wise page,
 * and case-study-wise page—including newly added backend items and custom slugs.
 */
export function buildPageSeoConfig({
  page,
  origin,
  siteContent,
  products,
  projects,
  activeProduct,
  activeProject,
}: BuildSeoParams): PageSeoMetadata {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const orgSchema = buildOrganizationSchema(cleanOrigin, siteContent);

  // 1. Dedicated Product-Wise Page (/products/:slug)
  if (page === 'products' && activeProduct) {
    const slug = getEffectiveSlug(activeProduct);
    const canonicalPath = buildRoutePath('products', slug);
    const canonicalUrl = `${cleanOrigin}${canonicalPath}`;
    const title = activeProduct.seoTitle?.trim()
      ? activeProduct.seoTitle.trim()
      : `${activeProduct.title} — ${activeProduct.category} | ${BRAND_NAME}`;
    const description = activeProduct.seoDescription?.trim()
      ? clampText(activeProduct.seoDescription, 160)
      : clampText(
          `${activeProduct.title}: ${activeProduct.shortDescription} ${activeProduct.flameRating} rated for ${activeProduct.application}. Request specifications from ${BRAND_NAME}.`,
          160
        );
    const keywords =
      activeProduct.seoKeywords?.trim() ||
      [
        activeProduct.title,
        activeProduct.category,
        activeProduct.taxonomyCategory,
        activeProduct.motorization,
        activeProduct.flameRating,
        'hospitality curtains',
        'architectural shading',
        BRAND_NAME,
      ]
        .filter(Boolean)
        .join(', ');

    const imageUrl = toAbsoluteUrl(cleanOrigin, activeProduct.image || DEFAULT_OG_IMAGE);
    const galleryUrls = Array.from(
      new Set([
        imageUrl,
        ...(activeProduct.gallery || []).map((img) => toAbsoluteUrl(cleanOrigin, img)),
      ])
    );

    return {
      title,
      description,
      keywords,
      canonicalPath,
      ogType: 'product',
      ogImage: imageUrl,
      ogImageAlt: `${activeProduct.title} — ${BRAND_NAME}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgSchema,
          buildBreadcrumbs(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Products', path: '/products' },
            { name: activeProduct.title, path: canonicalPath },
          ]),
          {
            '@type': 'Product',
            name: activeProduct.title,
            description: activeProduct.fullDescription || activeProduct.shortDescription,
            category: activeProduct.taxonomyCategory,
            image: galleryUrls,
            url: canonicalUrl,
            brand: {
              '@type': 'Brand',
              name: BRAND_NAME,
            },
            additionalProperty: (activeProduct.specs || []).map((spec) => ({
              '@type': 'PropertyValue',
              name: spec.label,
              value: spec.value,
            })),
            offers: {
              '@type': 'Offer',
              url: canonicalUrl,
              availability: 'https://schema.org/InStock',
              priceCurrency: 'USD',
              businessFunction: 'https://purl.org/goodrelations/v1#Sell',
            },
          },
        ],
      },
    };
  }

  // 2. Dedicated Case-Study-Wise Page (/case-studies/:slug)
  if (page === 'case-studies' && activeProject) {
    const slug = getEffectiveSlug(activeProject);
    const canonicalPath = buildRoutePath('case-studies', slug);
    const canonicalUrl = `${cleanOrigin}${canonicalPath}`;
    const title = activeProject.seoTitle?.trim()
      ? activeProject.seoTitle.trim()
      : `${activeProject.title} — Case Study | ${BRAND_NAME}`;
    const description = activeProject.seoDescription?.trim()
      ? clampText(activeProject.seoDescription, 160)
      : clampText(
          `${activeProject.title} in ${activeProject.location}, ${activeProject.country}. ${activeProject.shortDescription || activeProject.solution}`,
          160
        );
    const keywords =
      activeProject.seoKeywords?.trim() ||
      [
        activeProject.title,
        activeProject.clientBrand,
        activeProject.location,
        activeProject.country,
        activeProject.systemCategory,
        ...(activeProject.systemsInstalled || []),
        'hospitality case study',
        BRAND_NAME,
      ]
        .filter(Boolean)
        .join(', ');

    const imageUrl = toAbsoluteUrl(cleanOrigin, activeProject.image || DEFAULT_OG_IMAGE);
    const galleryUrls = Array.from(
      new Set([
        imageUrl,
        ...(activeProject.gallery || []).map((img) => toAbsoluteUrl(cleanOrigin, img)),
      ])
    );

    return {
      title,
      description,
      keywords,
      canonicalPath,
      ogType: 'article',
      ogImage: imageUrl,
      ogImageAlt: `${activeProject.title} (${activeProject.location}, ${activeProject.country})`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgSchema,
          buildBreadcrumbs(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Case Studies', path: '/case-studies' },
            { name: activeProject.title, path: canonicalPath },
          ]),
          {
            '@type': 'Article',
            headline: activeProject.title,
            description,
            image: galleryUrls,
            url: canonicalUrl,
            mainEntityOfPage: canonicalUrl,
            datePublished: `${activeProject.year || '2025'}-01-01`,
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
            about: {
              '@type': 'Place',
              name: `${activeProject.location}, ${activeProject.country}`,
            },
            keywords,
          },
        ],
      },
    };
  }

  // 3. Main Pages
  switch (page) {
    case 'products': {
      const canonicalPath = '/products';
      const title = `Architectural Drapery, Blinds & Shading Systems | ${BRAND_NAME}`;
      const description = clampText(
        `Explore ${products.length}+ hospitality curtains, blackout drapery, motorized indoor & monsoon outdoor blinds, and bioclimatic pergolas engineered by ${BRAND_NAME}.`,
        160
      );
      return {
        title,
        description,
        keywords:
          'contract curtains, hospitality blackout drapery, motorized roller blinds, monsoon blinds, bioclimatic pergolas, Casmura Contract',
        canonicalPath,
        ogType: 'website',
        ogImage: toAbsoluteUrl(cleanOrigin, siteContent.productsHeroImage || DEFAULT_OG_IMAGE),
        ogImageAlt: `${BRAND_NAME} Architectural Shading Systems`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgSchema,
            buildBreadcrumbs(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Products', path: canonicalPath },
            ]),
            {
              '@type': 'CollectionPage',
              name: 'Contract Shading & Drapery Systems',
              url: `${cleanOrigin}${canonicalPath}`,
              description,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: products.length,
                itemListElement: products.map((p, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: p.title,
                  url: `${cleanOrigin}${buildRoutePath('products', getEffectiveSlug(p))}`,
                })),
              },
            },
          ],
        },
      };
    }

    case 'case-studies': {
      const canonicalPath = '/case-studies';
      const title = `Hospitality Case Studies & Resort Installations | ${BRAND_NAME}`;
      const description = clampText(
        `Inspect ${projects.length}+ completed 5-star resort drapery, monsoon blind, and architectural shading projects across Maldives, Sri Lanka, Seychelles, and UAE.`,
        160
      );
      return {
        title,
        description,
        keywords:
          'luxury resort curtain installation, Maldives hotel drapery case studies, outdoor monsoon blinds projects, hospitality shading portfolio',
        canonicalPath,
        ogType: 'website',
        ogImage: toAbsoluteUrl(cleanOrigin, siteContent.caseStudiesHeroImage || DEFAULT_OG_IMAGE),
        ogImageAlt: `${BRAND_NAME} Hospitality Case Studies`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgSchema,
            buildBreadcrumbs(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Case Studies', path: canonicalPath },
            ]),
            {
              '@type': 'CollectionPage',
              name: 'Hospitality Case Studies',
              url: `${cleanOrigin}${canonicalPath}`,
              description,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: projects.length,
                itemListElement: projects.map((cs, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: cs.title,
                  url: `${cleanOrigin}${buildRoutePath('case-studies', getEffectiveSlug(cs))}`,
                })),
              },
            },
          ],
        },
      };
    }

    case 'automation': {
      const canonicalPath = '/automation';
      const title = `Motorized Drapery & Smart BMS Automation | ${BRAND_NAME}`;
      const description = clampText(
        'Integrate whisper-quiet Somfy, Forest, and Motionblinds motorized drapery with KNX, Crestron, Control4, Lutron, and guest room management systems.',
        160
      );
      return {
        title,
        description,
        keywords:
          'motorized curtain tracks, KNX drapery automation, Somfy hospitality motors, Forest Shuttle tracks, smart GRMS hotel blinds',
        canonicalPath,
        ogType: 'website',
        ogImage: toAbsoluteUrl(cleanOrigin, siteContent.automationHeroImage || DEFAULT_OG_IMAGE),
        ogImageAlt: `${BRAND_NAME} Motorized Drapery & Smart Automation`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgSchema,
            buildBreadcrumbs(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Automation', path: canonicalPath },
            ]),
            {
              '@type': 'Service',
              name: 'Motorized Drapery & Smart BMS Automation',
              provider: { '@id': `${cleanOrigin}/#organization` },
              url: `${cleanOrigin}${canonicalPath}`,
              description,
              areaServed: siteContent.regionsServed || [],
            },
          ],
        },
      };
    }

    case 'contact': {
      const canonicalPath = '/contact';
      const title = `Contact & Project Estimation Desk | ${BRAND_NAME}`;
      const description = clampText(
        `Request a hospitality drapery quote, book a sampling consultation, or download technical specifications with ${BRAND_NAME}'s Colombo & regional project desk.`,
        160
      );
      return {
        title,
        description,
        keywords:
          'Casmura Contract contact, hospitality curtain quotation, resort shading consultation, Sri Lanka Maldives drapery contractor',
        canonicalPath,
        ogType: 'website',
        ogImage: toAbsoluteUrl(cleanOrigin, siteContent.contactHeroImage || DEFAULT_OG_IMAGE),
        ogImageAlt: `${BRAND_NAME} Project Estimation Desk`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgSchema,
            buildBreadcrumbs(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Contact', path: canonicalPath },
            ]),
            {
              '@type': 'ContactPage',
              name: `Contact ${BRAND_NAME}`,
              url: `${cleanOrigin}${canonicalPath}`,
              description,
            },
          ],
        },
      };
    }

    case 'home':
    default: {
      const canonicalPath = '/';
      const title = `${BRAND_NAME} — Luxury Hospitality Drapery & Architectural Shading`;
      const description = clampText(
        `Precision contract drapery, motorized blinds, and architectural shade structures for 5-star resorts and luxury villas across ${siteContent.regionsServed?.length || 11} countries.`,
        160
      );
      return {
        title,
        description,
        keywords:
          'Casmura Contract, luxury hospitality curtains, architectural shading, motorized blinds Maldives, resort drapery Sri Lanka, monsoon blinds, pergolas',
        canonicalPath,
        ogType: 'website',
        ogImage: toAbsoluteUrl(cleanOrigin, siteContent.heroPosterImage || DEFAULT_OG_IMAGE),
        ogImageAlt: `${BRAND_NAME} Luxury Hospitality Drapery`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgSchema,
            {
              '@type': 'WebSite',
              '@id': `${cleanOrigin}/#website`,
              url: cleanOrigin || '/',
              name: BRAND_NAME,
              publisher: { '@id': `${cleanOrigin}/#organization` },
            },
          ],
        },
      };
    }
  }
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLdScript(data: Record<string, unknown>): void {
  const scriptId = 'casmura-seo-jsonld';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

/**
 * Synchronizes document <head> SEO tags, OpenGraph/Twitter social cards, canonical link,
 * and Schema.org JSON-LD for the active route.
 */
export function applySeoToDocument(seo: PageSeoMetadata, origin: string): void {
  if (typeof document === 'undefined') return;
  const cleanOrigin = origin.replace(/\/+$/, '');
  const canonicalUrl = `${cleanOrigin}${seo.canonicalPath}`;

  document.title = seo.title;
  upsertMetaTag('name', 'description', seo.description);
  upsertMetaTag('name', 'keywords', seo.keywords);
  upsertMetaTag('name', 'robots', 'index, follow, max-image-preview:large');

  upsertCanonicalLink(canonicalUrl);

  upsertMetaTag('property', 'og:type', seo.ogType);
  upsertMetaTag('property', 'og:site_name', BRAND_NAME);
  upsertMetaTag('property', 'og:title', seo.title);
  upsertMetaTag('property', 'og:description', seo.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', seo.ogImage);
  upsertMetaTag('property', 'og:image:alt', seo.ogImageAlt);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', seo.title);
  upsertMetaTag('name', 'twitter:description', seo.description);
  upsertMetaTag('name', 'twitter:image', seo.ogImage);

  upsertJsonLdScript(seo.jsonLd);
}
