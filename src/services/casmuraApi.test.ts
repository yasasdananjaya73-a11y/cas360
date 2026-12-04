import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRoutePath,
  computeMarqueeDurationSeconds,
  getApiBaseUrl,
  getEffectiveSlug,
  getPageDisplayLabel,
  getPageDocumentTitle,
  hydrateCatalogFromContentRows,
  parsePathnameRoute,
  parsePipeDelimitedLocations,
  slugifyText,
} from './casmuraApi.ts';

test('getApiBaseUrl trims trailing slashes and returns empty string when unset', () => {
  assert.equal(getApiBaseUrl('https://api.casmura.example.com/prod///'), 'https://api.casmura.example.com/prod');
  assert.equal(getApiBaseUrl('  '), '');
  assert.equal(getApiBaseUrl(''), '');
});

test('hydrateCatalogFromContentRows merges live backend content keys cleanly and keeps catalog empty when unset', () => {
  const result = hydrateCatalogFromContentRows([
    { type: 'hero_title', value: 'Bespoke Coastal Shading' },
    { type: 'hero_video', value: 'https://cdn.example.com/hero.mp4' },
    { type: 'contact_email', value: 'desk@casmura.com' },
    { type: 'spec_sheet_pdf', value: 'https://cdn.example.com/catalogue.pdf' },
    { type: 'products_hero_image', value: 'https://cdn.example.com/products-hero.jpg' },
    { type: 'case_studies_hero_image', value: 'https://cdn.example.com/cases-hero.jpg' },
    { type: 'automation_hero_image', value: 'https://cdn.example.com/auto-hero.jpg' },
    { type: 'contact_hero_image', value: 'https://cdn.example.com/contact-hero.jpg' },
  ]);

  assert.equal(result.siteContent.heroHeadline, 'Bespoke Coastal Shading');
  assert.equal(result.siteContent.heroVideoDesktop, 'https://cdn.example.com/hero.mp4');
  assert.equal(result.siteContent.contactEmail, 'desk@casmura.com');
  assert.equal(result.siteContent.productsHeroImage, 'https://cdn.example.com/products-hero.jpg');
  assert.equal(result.siteContent.caseStudiesHeroImage, 'https://cdn.example.com/cases-hero.jpg');
  assert.equal(result.siteContent.automationHeroImage, 'https://cdn.example.com/auto-hero.jpg');
  assert.equal(result.siteContent.contactHeroImage, 'https://cdn.example.com/contact-hero.jpg');
  assert.equal(result.documents[0].pdfUrl, 'https://cdn.example.com/catalogue.pdf');
  assert.deepEqual(result.products, []);
  assert.deepEqual(result.projects, []);
  assert.deepEqual(result.clients, []);
});

test('hydrateCatalogFromContentRows supports photo hero mode and ignores admin_auth_ rows', () => {
  const result = hydrateCatalogFromContentRows([
    { type: 'admin_auth_hash', value: 'secret-should-be-ignored' },
    { type: 'admin_auth_username', value: 'admin' },
    { type: 'hero_media_type', value: 'photo' },
    { type: 'hero_image_desktop', value: 'https://cdn.example.com/hero-desktop.jpg' },
    { type: 'hero_image_mobile', value: 'https://cdn.example.com/hero-mobile.jpg' },
  ]);

  assert.equal(result.siteContent.heroMediaType, 'photo');
  assert.equal(result.siteContent.heroImageDesktop, 'https://cdn.example.com/hero-desktop.jpg');
  assert.equal(result.siteContent.heroImageMobile, 'https://cdn.example.com/hero-mobile.jpg');
  assert.equal(JSON.stringify(result).includes('secret-should-be-ignored'), false);
});

test('parsePathnameRoute parses clean URLs for main, product-wise, and case-study-wise pages', () => {
  assert.deepEqual(parsePathnameRoute('/'), {
    page: 'home',
    productSlug: null,
    caseStudySlug: null,
  });
  assert.deepEqual(parsePathnameRoute('/case-studies'), {
    page: 'case-studies',
    productSlug: null,
    caseStudySlug: null,
  });
  assert.deepEqual(parsePathnameRoute('/case-studies/hotel-jordan'), {
    page: 'case-studies',
    productSlug: null,
    caseStudySlug: 'hotel-jordan',
  });
  assert.deepEqual(parsePathnameRoute('/products'), {
    page: 'products',
    productSlug: null,
    caseStudySlug: null,
  });
  assert.deepEqual(parsePathnameRoute('/products/blackout-curtains'), {
    page: 'products',
    productSlug: 'blackout-curtains',
    caseStudySlug: null,
  });
  assert.deepEqual(parsePathnameRoute('/automation/'), {
    page: 'automation',
    productSlug: null,
    caseStudySlug: null,
  });
  assert.deepEqual(parsePathnameRoute('/unknown-path'), {
    page: 'home',
    productSlug: null,
    caseStudySlug: null,
  });
});

test('buildRoutePath generates clean URL paths without hashes for products and case studies', () => {
  assert.equal(buildRoutePath('home'), '/');
  assert.equal(buildRoutePath('case-studies'), '/case-studies');
  assert.equal(buildRoutePath('case-studies', 'agra-hotel'), '/case-studies/agra-hotel');
  assert.equal(buildRoutePath('products'), '/products');
  assert.equal(buildRoutePath('products', 'sheer-curtains'), '/products/sheer-curtains');
  assert.equal(buildRoutePath('contact').includes('#'), false);
});

test('getEffectiveSlug prefers custom backend slug, falls back to slug, then title', () => {
  assert.equal(
    getEffectiveSlug({
      customSlug: 'Custom Luxury Resort 2026!',
      slug: 'old-slug',
      title: 'Hotel Jordan',
    }),
    'custom-luxury-resort-2026'
  );
  assert.equal(
    getEffectiveSlug({ slug: 'hotel-jordan', title: 'Hotel Jordan' }),
    'hotel-jordan'
  );
  assert.equal(
    getEffectiveSlug({ title: 'Conrad Maldives Overwater Villas' }),
    'conrad-maldives-overwater-villas'
  );
});

test('computeMarqueeDurationSeconds preserves strictly constant px/s velocity as logos scale', () => {
  const speedPxPerSec = 95;
  const eightLogoWidth = 1936;
  const fortyLogoWidth = 9680;

  const dur8 = computeMarqueeDurationSeconds(eightLogoWidth, speedPxPerSec);
  const dur40 = computeMarqueeDurationSeconds(fortyLogoWidth, speedPxPerSec);

  assert.ok(dur8 >= 18 && dur8 <= 24, 'Expected smooth lively marquee duration for 8 logos');
  assert.ok(
    Math.abs(eightLogoWidth / dur8 - fortyLogoWidth / dur40) < 0.1,
    'Physical pixel speed must remain constant regardless of logo count'
  );
});

test('parsePipeDelimitedLocations cleanly extracts regions without dangling separators', () => {
  const raw = 'Sri Lanka | Maldives | Saudi Arabia | UAE | Japan | | Tanzania |';
  assert.deepEqual(parsePipeDelimitedLocations(raw), [
    'Sri Lanka',
    'Maldives',
    'Saudi Arabia',
    'UAE',
    'Japan',
    'Tanzania',
  ]);
  assert.equal(
    parsePipeDelimitedLocations('No. 42 Galle Road, Colombo 03, Sri Lanka'),
    null
  );
});

test('getPageDisplayLabel and getPageDocumentTitle format labels and titles per route', () => {
  assert.equal(getPageDisplayLabel('case-studies'), 'Hospitality Case Studies');
  assert.equal(getPageDisplayLabel('case-studies', 'Hotel Jordan'), 'Hotel Jordan');
  assert.equal(getPageDisplayLabel('products', 'Blackout Drapery'), 'Blackout Drapery');
  assert.equal(
    getPageDocumentTitle('products', 'Blackout Drapery'),
    'Blackout Drapery | Casmura Contract'
  );
  assert.equal(
    getPageDocumentTitle('case-studies', 'Hotel Jordan'),
    'Hotel Jordan — Case Study | Casmura Contract'
  );
});

test('slugifyText creates clean URL-safe slugs', () => {
  assert.equal(slugifyText('  Motorized Wave-Fold Drapery! '), 'motorized-wave-fold-drapery');
});
