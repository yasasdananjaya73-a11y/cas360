import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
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

const SITE_ORIGIN = 'https://casmura.netlify.app';
const LIVE_CONTENT_URL = 'https://casmura-api.casmura-contract.workers.dev/api/content';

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

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(LIVE_CONTENT_URL, {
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
 * True Multi-Page SEO Plugin:
 * 1. Dev server: serves clean extensionless URLs (/products, /case-studies, /automation, /contact,
 *    /products/:slug, /case-studies/:slug) from their dedicated folder index.html files WITHOUT
 *    exposing `.html` or forcing redirects, and injects route-specific SEO tags on every request.
 * 2. Production build: splits all main pages, product-wise pages, and case-study-wise pages into
 *    separate static index.html files under dist/ and writes an up-to-date sitemap.xml.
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
      const distDir = path.resolve(__dirname, 'dist');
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
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      casmuraMultiPageSeoPlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          products: path.resolve(__dirname, 'products/index.html'),
          'case-studies': path.resolve(__dirname, 'case-studies/index.html'),
          automation: path.resolve(__dirname, 'automation/index.html'),
          contact: path.resolve(__dirname, 'contact/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
