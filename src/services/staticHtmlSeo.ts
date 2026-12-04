import type {
  PageRoute,
  ProductItem,
  ProjectCaseStudy,
  SiteContentConfig,
} from '../types/casmura.ts';
import { buildRoutePath, getEffectiveSlug } from './casmuraApi.ts';
import { buildPageSeoConfig, type PageSeoMetadata } from './seo.ts';

export interface StaticSeoPageDescriptor {
  routePath: string;
  outputRelPath: string;
  priority: string;
  changefreq: string;
  seo: PageSeoMetadata;
  noscriptHtml: string;
}

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildNoscriptSummary(
  heading: string,
  description: string,
  links: Array<{ href: string; label: string }> = []
): string {
  const safeLinks = links
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`
    )
    .join('');

  return [
    '<noscript>',
    '<main style="max-width:960px;margin:2rem auto;padding:1.5rem;font-family:sans-serif;color:#00214A;">',
    `<h1>${escapeHtml(heading)}</h1>`,
    `<p>${escapeHtml(description)}</p>`,
    '<nav aria-label="Primary Navigation"><ul>',
    '<li><a href="/">Home</a></li>',
    '<li><a href="/products">Products</a></li>',
    '<li><a href="/case-studies">Case Studies</a></li>',
    '<li><a href="/automation">Automation</a></li>',
    '<li><a href="/contact">Contact</a></li>',
    '</ul></nav>',
    safeLinks ? `<ul>${safeLinks}</ul>` : '',
    '</main>',
    '</noscript>',
  ].join('');
}

/**
 * Injects complete page-specific Google SEO tags, OpenGraph, Twitter Cards, canonical URL,
 * Schema.org JSON-LD, and crawlable <noscript> content into a compiled HTML template.
 */
export function injectSeoIntoHtmlTemplate(
  templateHtml: string,
  seo: PageSeoMetadata,
  origin: string,
  noscriptHtml = ''
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const canonicalUrl = cleanOrigin ? `${cleanOrigin}${seo.canonicalPath}` : '';
  const safeJsonLd = JSON.stringify(seo.jsonLd).replace(/<\/script>/gi, '<\\/script>');

  const seoHeadBlock = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    canonicalUrl ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />` : '',
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:site_name" content="Casmura Contract" />`,
    canonicalUrl ? `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />` : '',
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<script id="casmura-seo-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  let html = templateHtml;

  // Strip baseline tags so each static page has exactly one authoritative set of SEO tags
  html = html.replace(/<title>[\s\S]*?<\/title>/gi, '');
  html = html.replace(/<meta\s+name="(?:description|keywords|robots|twitter:[^"]+)"[^>]*>/gi, '');
  html = html.replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, '');
  html = html.replace(/<link\s+rel="canonical"[^>]*>/gi, '');
  html = html.replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');

  html = html.replace('</head>', `    ${seoHeadBlock}\n  </head>`);

  if (noscriptHtml) {
    html = html.replace(
      /<div id="root"><\/div>/i,
      `<div id="root"></div>\n    ${noscriptHtml}`
    );
  }

  return html;
}

/**
 * Generates static SEO page descriptors for every main page, every product-wise page,
 * and every case-study-wise page so each URL breaks out into its own index.html file.
 */
export function buildAllStaticSeoPages(
  origin: string,
  siteContent: SiteContentConfig,
  products: ProductItem[],
  projects: ProjectCaseStudy[]
): StaticSeoPageDescriptor[] {
  const pages: StaticSeoPageDescriptor[] = [];
  const mainRoutes: Array<{
    page: PageRoute;
    outputRelPath: string;
    priority: string;
    changefreq: string;
  }> = [
    { page: 'home', outputRelPath: 'index.html', priority: '1.0', changefreq: 'weekly' },
    {
      page: 'products',
      outputRelPath: 'products/index.html',
      priority: '0.9',
      changefreq: 'weekly',
    },
    {
      page: 'case-studies',
      outputRelPath: 'case-studies/index.html',
      priority: '0.9',
      changefreq: 'weekly',
    },
    {
      page: 'automation',
      outputRelPath: 'automation/index.html',
      priority: '0.8',
      changefreq: 'monthly',
    },
    {
      page: 'contact',
      outputRelPath: 'contact/index.html',
      priority: '0.8',
      changefreq: 'monthly',
    },
  ];

  for (const route of mainRoutes) {
    const seo = buildPageSeoConfig({
      page: route.page,
      origin,
      siteContent,
      products,
      projects,
    });
    const extraLinks =
      route.page === 'products'
        ? products.map((p) => ({
            href: buildRoutePath('products', getEffectiveSlug(p)),
            label: p.title,
          }))
        : route.page === 'case-studies'
        ? projects.map((cs) => ({
            href: buildRoutePath('case-studies', getEffectiveSlug(cs)),
            label: cs.title,
          }))
        : [];

    pages.push({
      routePath: seo.canonicalPath,
      outputRelPath: route.outputRelPath,
      priority: route.priority,
      changefreq: route.changefreq,
      seo,
      noscriptHtml: buildNoscriptSummary(seo.title, seo.description, extraLinks),
    });
  }

  for (const product of products) {
    const slug = getEffectiveSlug(product);
    const seo = buildPageSeoConfig({
      page: 'products',
      origin,
      siteContent,
      products,
      projects,
      activeProduct: product,
    });
    pages.push({
      routePath: seo.canonicalPath,
      outputRelPath: `products/${slug}/index.html`,
      priority: '0.8',
      changefreq: 'monthly',
      seo,
      noscriptHtml: buildNoscriptSummary(product.title, seo.description),
    });
  }

  for (const project of projects) {
    const slug = getEffectiveSlug(project);
    const seo = buildPageSeoConfig({
      page: 'case-studies',
      origin,
      siteContent,
      products,
      projects,
      activeProject: project,
    });
    pages.push({
      routePath: seo.canonicalPath,
      outputRelPath: `case-studies/${slug}/index.html`,
      priority: '0.8',
      changefreq: 'monthly',
      seo,
      noscriptHtml: buildNoscriptSummary(project.title, seo.description),
    });
  }

  return pages;
}

/**
 * Generates an XML sitemap matching every static HTML entry route.
 */
export function generateSitemapXml(
  origin: string,
  pages: Array<{ routePath: string; priority: string; changefreq: string }>
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const urls = pages
    .map(
      (page) =>
        `  <url>\n    <loc>${escapeHtml(`${cleanOrigin}${page.routePath}`)}</loc>\n    <changefreq>${escapeHtml(page.changefreq)}</changefreq>\n    <priority>${escapeHtml(page.priority)}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
