import type {
  ClientLogo,
  CustomPageItem,
  LeadRecord,
  ProductItem,
  ProjectCaseStudy,
  SiteContentConfig,
  TechnicalDocument,
  TestimonialItem,
} from '../types/casmura.ts';

export const REGIONS_SERVED = [
  'Sri Lanka',
  'Maldives',
  'Saudi Arabia',
  'UAE',
  'Japan',
  'Seychelles',
  'Mauritius',
  'Indonesia',
  'Philippines',
  'Singapore',
  'Tanzania',
];

export const INITIAL_CLIENTS: ClientLogo[] = [];

export const INITIAL_PRODUCTS: ProductItem[] = [];

export const INITIAL_PROJECTS: ProjectCaseStudy[] = [];

export const INITIAL_DOCUMENTS: TechnicalDocument[] = [
  {
    id: 'doc-master-catalogue',
    title: 'Casmura Contract Master Product Catalogue',
    category: 'Contract Catalogue',
    fileCode: 'CAS-CAT-2026-EN',
    version: '2026 Edition · Rev 4.2',
    pages: 48,
    summary:
      'Complete architectural overview of Casmura contract drapery systems, indoor solar rollers, marine zip-screens, bioclimatic pergolas, and interior decor essentials.',
    downloadCount: 142,
  },
  {
    id: 'doc-bms-wiring',
    title: 'Motorized Drapery & BMS / KNX Wiring Guide',
    category: 'Wiring & BMS',
    fileCode: 'CAS-TECH-BMS-09',
    version: 'Rev 3.1',
    pages: 22,
    summary:
      'Electrical schematic reference for Forest, Somfy, Motionblinds, and Aqara drives integrating with KNX, Crestron, Control4, Lutron, and Loxone.',
    downloadCount: 98,
  },
  {
    id: 'doc-fabric-standards',
    title: 'Hospitality Flame-Retardant & Marine Fabric Spec Book',
    category: 'Fabric Standards',
    fileCode: 'CAS-FAB-FR-12',
    version: 'Rev 2.8',
    pages: 34,
    summary:
      'Technical test matrix covering NFPA 701, BS 5867 Part 2, ISO colorfastness, acoustic NRC ratings, and coastal salt-spray resistance.',
    downloadCount: 76,
  },
  {
    id: 'doc-cad-recess',
    title: 'Ceiling Recess & Pelmet Pocket Architectural Schedule',
    category: 'CAD & Recess',
    fileCode: 'CAS-CAD-REC-05',
    version: 'Rev 2.0',
    pages: 16,
    summary:
      'Minimum pocket widths, dual-track clearances, motor power outlet placements, and structural blocking requirements for MEP & interior architects.',
    downloadCount: 114,
  },
];

export const INITIAL_LEADS: LeadRecord[] = [];

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [];

export const INITIAL_SITE_CONTENT: SiteContentConfig = {
  heroHeadline: 'Inspired by Luxury.\nCrafted for Living.',
  heroSubheadline: 'Refined contract solutions for exceptional spaces.',
  heroMediaType: 'video',
  heroVideoDesktop: '',
  heroVideoMobile: '',
  heroImageDesktop: '',
  heroImageMobile: '',
  heroPosterImage: '',
  introHeading: 'Mastering Light & Architectural Elegance',
  introSummary:
    'Precision drapery, automated blinds, and architectural shade structures tailored for luxury villas, 5-star resorts, and premier residences across the Indian Ocean.',
  statYears: '16+',
  statClients: '300+',
  statProjects: '100+',
  trustSubsidiary: 'Avarna Holdings',
  trustGuarantee: 'Premium Quality Products',
  trustHospitality: '100+ Luxury Resorts',
  regionsServed: [...REGIONS_SERVED],
  clientsHeading: 'OUR VALUED CLIENTS',
  clientsSubheading:
    'Building lasting partnerships through quality, precision and architectural excellence.',
  productsSectionHeading: 'Comprehensive Interior & Shading Products',
  portfolioEyebrow: 'Portfolio Highlights',
  portfolioHeading: '100+ Luxury Resort & Villa Projects',
  portfolioSummary:
    'Showcasing iconic hospitality drapery and outdoor shading installations across Indian Ocean destination sanctuaries.',
  automationEyebrow: 'Smart Architectural Integration',
  automationHeading: 'Automated Drapery & Home Systems',
  whyUsEyebrow: 'Why Choose Us',
  whyUsHeading: 'Hospitality & Contract Solutions',
  productsHeroKicker: 'Architectural Shading & Interior Systems',
  productsHeroTitle: 'Contract Product Specifications & Catalog',
  productsHeroDesc:
    'Engineered for 5-star guest suites, oceanfront villas, bioclimatic pergolas, and bespoke hospitality interiors across tropical and coastal climates.',
  productsHeroImage: '',
  caseStudiesHeroKicker: 'Hospitality Project Portfolio',
  caseStudiesHeroTitle: 'Real Spaces. Lasting Impressions.',
  caseStudiesHeroDesc:
    'Discover how CASMURA transforms spaces with timeless design and exceptional craftsmanship across Sri Lanka, the Maldives, Seychelles, and premier hospitality destinations.',
  caseStudiesHeroImage: '',
  automationHeroKicker: 'Smart Architectural Integration',
  automationHeroTitle: 'Automated Drapery, Motorization & GRMS Integration',
  automationHeroDesc:
    'Pre-engineered motorization packages compatible with Forest, Somfy, Motionblinds, Aqara, Dooya, KNX, Crestron, Control4, Lutron, and Loxone.',
  automationHeroImage: '',
  contactHeroKicker: 'Estimation & Specification Desk',
  contactHeroTitle: "Let's Create Something Exceptional.",
  contactHeroDesc:
    'Submit your project BOQ requirements, schedule a sampling presentation, or connect directly with our Colombo contract desk via WhatsApp.',
  contactHeroImage: '',
  contactAddress: 'No. 25/1/1, Elibank Rd, Colombo, Sri Lanka',
  contactEmail: 'contract.marketing@lightnshade.com',
  contactPhone: '+94 77 777 1 775',
  whatsappNumber: '94777771775',
  businessHours: '09.00 AM – 05.00 PM (Mon – Sat)',
  linkedinUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
};

export const INITIAL_CUSTOM_PAGES: CustomPageItem[] = [];
