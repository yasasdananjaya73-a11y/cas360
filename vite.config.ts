import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig, type Plugin} from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
import {
  INITIAL_CLIENTS,
  INITIAL_DOCUMENTS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_SITE_CONTENT,
  INITIAL_TESTIMONIALS,
} from './src/data/seedData.ts';
import {
  getEffectiveSlug,
  hydrateCatalogFromContentRows,
  parsePathnameRoute,
  type CasmuraCatalogState,
  type ContentRow,
} from './src/services/casmuraApi.ts';
import {buildPageSeoConfig} from './src/services/seo.ts';
import {
  buildAllStaticSeoPages,
  generateSitemapXml,
  injectSeoIntoHtmlTemplate,
} from './src/services/staticHtmlSeo.ts';

const SITE_ORIGIN = (process.env.VITE_SITE_URL || '').replace(/\/+$/, '');
const API_BASE_URL = (process.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const MPA_ROUTE_TO_HTML: Record<string, string> = {
  '/products': '/products/index.html',
  '/case-studies': '/case-studies/index.html',
  '/automation': '/automation/index.html',
  '/contact': '/contact/index.html',
};

async function loadBuildTimeCatalog(): Promise<CasmuraCatalogState> {
  const defaults: CasmuraCatalogState = {
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    clients: INITIAL_CLIENTS,
    documents: INITIAL_DOCUMENTS,
    testimonials: INITIAL_TESTIMONIALS,
    siteContent: INITIAL_SITE_CONTENT,
  };

  if (!API_BASE_URL) {
    return defaults;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const response = await fetch(`${API_BASE_URL}/content`, {
      headers: {Accept: 'application/json'},
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return defaults;
    const rows = (await response.json()) as ContentRow[];
    if (!Array.isArray(rows)) return defaults;
    return hydrateCatalogFromContentRows(rows, defaults);
  } catch {
    return defaults;
  }
}

/**
 * Multi-Page SEO Plugin:
 * 1. Dev server: serves extensionless URLs (/products, /case-studies, /automation, /contact,
 *    /products/:slug, /case-studies/:slug) from their dedicated index.html files and injects
 *    route-specific SEO metadata on every request.
 * 2. Production build: outputs static index.html files for main, product, and case-study routes
 *    under dist/ alongside up-to-date sitemap.xml and robots.txt.
 */
function casmuraMultiPageSeoPlugin(): Plugin {
  return {
    name: 'casmura-multi-page-seo',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }
        const [pathname, query = ''] = req.url.split('?');
        const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
        const suffix = query ? `?${query}` : '';

        if (MPA_ROUTE_TO_HTML[normalized]) {
          req.url = `${MPA_ROUTE_TO_HTML[normalized]}${suffix}`;
        } else if (
          normalized.startsWith('/products/') &&
          !normalized.endsWith('.html') &&
          !path.extname(normalized)
        ) {
          req.url = `/products/index.html${suffix}`;
        } else if (
          normalized.startsWith('/case-studies/') &&
          !normalized.endsWith('.html') &&
          !path.extname(normalized)
        ) {
          req.url = `/case-studies/index.html${suffix}`;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.server || !ctx.originalUrl) return html;
        const pathname = ctx.originalUrl.split('?')[0] || '/';
        const parsed = parsePathnameRoute(pathname);
        const activeProduct =
          parsed.page === 'products' && parsed.productSlug
            ? INITIAL_PRODUCTS.find(
                (p) =>
                  getEffectiveSlug(p).toLowerCase() === parsed.productSlug?.toLowerCase() ||
                  p.slug.toLowerCase() === parsed.productSlug?.toLowerCase()
              ) ?? null
            : null;
        const activeProject =
          parsed.page === 'case-studies' && parsed.caseStudySlug
            ? INITIAL_PROJECTS.find(
                (cs) =>
                  getEffectiveSlug(cs).toLowerCase() === parsed.caseStudySlug?.toLowerCase() ||
                  cs.slug.toLowerCase() === parsed.caseStudySlug?.toLowerCase()
              ) ?? null
            : null;

        const seo = buildPageSeoConfig({
          page: parsed.page,
          origin: SITE_ORIGIN,
          siteContent: INITIAL_SITE_CONTENT,
          products: INITIAL_PRODUCTS,
          projects: INITIAL_PROJECTS,
          activeProduct,
          activeProject,
        });

        return injectSeoIntoHtmlTemplate(html, seo, SITE_ORIGIN);
      },
    },
    async closeBundle(error?: Error): Promise<void> {
      if (error) return;
      const distDir = path.resolve(rootDir, 'dist');
      const rootHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(rootHtmlPath)) return;

      const templateHtml = fs.readFileSync(rootHtmlPath, 'utf-8');
      const catalog = await loadBuildTimeCatalog();
      const staticPages = buildAllStaticSeoPages(
        SITE_ORIGIN,
        catalog.siteContent,
        catalog.products,
        catalog.projects
      );

      for (const page of staticPages) {
        const targetPath = path.join(distDir, page.outputRelPath);
        fs.mkdirSync(path.dirname(targetPath), {recursive: true});
        const renderedHtml = injectSeoIntoHtmlTemplate(
          templateHtml,
          page.seo,
          SITE_ORIGIN,
          page.noscriptHtml
        );
        fs.writeFileSync(targetPath, renderedHtml, 'utf-8');
      }

      const sitemapXml = generateSitemapXml(SITE_ORIGIN, staticPages);
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

      const sitemapUrl = SITE_ORIGIN ? `${SITE_ORIGIN}/sitemap.xml` : '/sitemap.xml';
      const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
      fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), casmuraMultiPageSeoPlugin()],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(rootDir, 'index.html'),
          products: path.resolve(rootDir, 'products/index.html'),
          'case-studies': path.resolve(rootDir, 'case-studies/index.html'),
          automation: path.resolve(rootDir, 'automation/index.html'),
          contact: path.resolve(rootDir, 'contact/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
