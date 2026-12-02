import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_SITE_CONTENT,
} from '../data/seedData.ts';
import type { ProductItem, ProjectCaseStudy } from '../types/casmura.ts';
import { buildPageSeoConfig } from './seo.ts';
import {
  buildAllStaticSeoPages,
  generateSitemapXml,
  injectSeoIntoHtmlTemplate,
} from './staticHtmlSeo.ts';

const ORIGIN = 'https://casmura.netlify.app';

test('buildPageSeoConfig generates Organization + WebSite JSON-LD on Home', () => {
  const seo = buildPageSeoConfig({
    page: 'home',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
  });

  assert.equal(seo.canonicalPath, '/');
  assert.equal(seo.ogType, 'website');
  assert.ok(seo.description.length <= 160);
  const graph = (seo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  assert.ok(graph.some((node) => node['@type'] === 'Organization'));
  assert.ok(graph.some((node) => node['@type'] === 'WebSite'));
});

test('buildPageSeoConfig generates automatic Product SEO and honors custom backend slug/SEO overrides', () => {
  const autoProduct = INITIAL_PRODUCTS[0];
  const autoSeo = buildPageSeoConfig({
    page: 'products',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    activeProduct: autoProduct,
  });

  assert.equal(autoSeo.canonicalPath, `/products/${autoProduct.slug}`);
  assert.equal(autoSeo.ogType, 'product');
  assert.ok(autoSeo.title.includes(autoProduct.title));
  const autoGraph = (autoSeo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  assert.ok(autoGraph.some((node) => node['@type'] === 'Product'));
  assert.ok(autoGraph.some((node) => node['@type'] === 'BreadcrumbList'));

  const backendProduct: ProductItem = {
    ...autoProduct,
    id: 'prod-backend-99',
    title: 'Acoustic Ripplefold Linen Drapery',
    slug: 'acoustic-ripplefold-linen',
    customSlug: 'maldives-villa-acoustic-drapery',
    seoTitle: 'Maldives Villa Acoustic Drapery | Casmura Contract',
    seoDescription: 'Custom marine-grade acoustic ripplefold drapery engineered for overwater villas.',
    seoKeywords: 'maldives curtains, acoustic drapery, Casmura',
  };

  const customSeo = buildPageSeoConfig({
    page: 'products',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: [...INITIAL_PRODUCTS, backendProduct],
    projects: INITIAL_PROJECTS,
    activeProduct: backendProduct,
  });

  assert.equal(customSeo.canonicalPath, '/products/maldives-villa-acoustic-drapery');
  assert.equal(customSeo.title, 'Maldives Villa Acoustic Drapery | Casmura Contract');
  assert.equal(
    customSeo.description,
    'Custom marine-grade acoustic ripplefold drapery engineered for overwater villas.'
  );
  assert.equal(customSeo.keywords, 'maldives curtains, acoustic drapery, Casmura');
});

test('buildPageSeoConfig generates automatic Case Study Article JSON-LD and honors custom backend fields', () => {
  const autoProject = INITIAL_PROJECTS[0];
  const autoSeo = buildPageSeoConfig({
    page: 'case-studies',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    activeProject: autoProject,
  });

  assert.equal(autoSeo.canonicalPath, `/case-studies/${autoProject.slug}`);
  assert.equal(autoSeo.ogType, 'article');
  assert.ok(autoSeo.title.includes(autoProject.title));
  const autoGraph = (autoSeo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  assert.ok(autoGraph.some((node) => node['@type'] === 'Article'));
  assert.ok(autoGraph.some((node) => node['@type'] === 'BreadcrumbList'));

  const backendProject: ProjectCaseStudy = {
    ...autoProject,
    id: 'proj-backend-88',
    title: 'Ritz-Carlton Fari Islands',
    slug: 'ritz-carlton-fari-islands',
    customSlug: 'fari-islands-resort-shading',
    seoTitle: 'Ritz-Carlton Fari Islands Shading Case Study | Casmura Contract',
    seoDescription: 'Motorized coastal drapery and weather blinds installed across luxury ocean villas.',
  };

  const customSeo = buildPageSeoConfig({
    page: 'case-studies',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: [...INITIAL_PROJECTS, backendProject],
    activeProject: backendProject,
  });

  assert.equal(customSeo.canonicalPath, '/case-studies/fari-islands-resort-shading');
  assert.equal(
    customSeo.title,
    'Ritz-Carlton Fari Islands Shading Case Study | Casmura Contract'
  );
  assert.ok(customSeo.description.length <= 160);
});

test('buildPageSeoConfig produces CollectionPage ItemList for Products & Case Studies indexes', () => {
  const productsIndexSeo = buildPageSeoConfig({
    page: 'products',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
  });
  const casesIndexSeo = buildPageSeoConfig({
    page: 'case-studies',
    origin: ORIGIN,
    siteContent: INITIAL_SITE_CONTENT,
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
  });

  const pGraph = (productsIndexSeo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];
  const cGraph = (casesIndexSeo.jsonLd['@graph'] as Array<Record<string, unknown>>) || [];

  assert.ok(pGraph.some((node) => node['@type'] === 'CollectionPage'));
  assert.ok(cGraph.some((node) => node['@type'] === 'CollectionPage'));
});

test('buildAllStaticSeoPages breaks every main, product, and case study page into its own index.html', () => {
  const pages = buildAllStaticSeoPages(
    ORIGIN,
    INITIAL_SITE_CONTENT,
    INITIAL_PRODUCTS,
    INITIAL_PROJECTS
  );

  const outputPaths = new Set(pages.map((p) => p.outputRelPath));
  assert.ok(outputPaths.has('index.html'));
  assert.ok(outputPaths.has('products/index.html'));
  assert.ok(outputPaths.has('case-studies/index.html'));
  assert.ok(outputPaths.has('automation/index.html'));
  assert.ok(outputPaths.has('contact/index.html'));
  assert.ok(outputPaths.has(`products/${INITIAL_PRODUCTS[0].slug}/index.html`));
  assert.ok(outputPaths.has(`case-studies/${INITIAL_PROJECTS[0].slug}/index.html`));
  assert.equal(pages.length, 5 + INITIAL_PRODUCTS.length + INITIAL_PROJECTS.length);

  const sampleTemplate =
    '<!doctype html><html><head><title>Old</title><meta name="description" content="old" /></head><body><div id="root"></div></body></html>';
  const casePage = pages.find(
    (p) => p.outputRelPath === `case-studies/${INITIAL_PROJECTS[0].slug}/index.html`
  )!;
  const rendered = injectSeoIntoHtmlTemplate(
    sampleTemplate,
    casePage.seo,
    ORIGIN,
    casePage.noscriptHtml
  );

  assert.ok(rendered.includes(`<link rel="canonical" href="${ORIGIN}/case-studies/${INITIAL_PROJECTS[0].slug}" />`));
  assert.ok(rendered.includes('id="casmura-seo-jsonld"'));
  assert.ok(rendered.includes('<noscript>'));

  const sitemap = generateSitemapXml(ORIGIN, pages);
  assert.ok(sitemap.includes(`<loc>${ORIGIN}/products/${INITIAL_PRODUCTS[0].slug}</loc>`));
  assert.ok(sitemap.includes(`<loc>${ORIGIN}/case-studies/${INITIAL_PROJECTS[0].slug}</loc>`));
});
