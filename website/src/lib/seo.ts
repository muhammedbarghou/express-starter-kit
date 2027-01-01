import { FAQ_ITEMS, SITE } from '@/data/site';

/** Production origin, without a trailing slash. Keep in sync with index.html. */
export const SITE_URL = 'https://express-starter-kit.vercel.app';

export const SITE_TITLE = 'Express 5 API Starter Kit with JWT Auth & Databases';

export const SITE_DESCRIPTION =
  'Scaffold a clean Express 5 starter kit with MongoDB, PostgreSQL or MySQL, JWT auth, Vitest tests, ESLint and Prettier. Zero config, one command, ready to run.';

export const SITE_IMAGE = `${SITE_URL}/og-image.png`;

/** FAQ answers use inline-code backticks on the page; schema.org wants plain text. */
const plainText = (text: string): string => text.replace(/`/g, '');

export type JsonLd = Record<string, unknown>;

const author = {
  '@type': 'Person',
  name: SITE.author,
  url: SITE.github,
};

/**
 * Structured data injected into <head> at build time by scripts/prerender.mjs.
 * Each entry is emitted as its own JSON-LD block so top-level types stay simple.
 */
export const getStructuredData = (): JsonLd[] => [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE.name,
    alternateName: 'Express 5 API Starter Kit',
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    publisher: author,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#software`,
    name: SITE.name,
    alternateName: 'Express 5 API Starter Kit',
    softwareVersion: SITE.version,
    description:
      'Beginner-friendly Express 5 starter kit with optional MongoDB, PostgreSQL or MySQL, JWT auth, Vitest tests and clean tooling.',
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: 'Express.js starter kit',
    operatingSystem: 'Windows, macOS, Linux',
    programmingLanguage: 'JavaScript',
    runtimePlatform: 'Node.js',
    url: `${SITE_URL}/`,
    downloadUrl: SITE.npm,
    codeRepository: SITE.github,
    license: SITE.license,
    image: SITE_IMAGE,
    featureList: [
      'Express 5 with JavaScript ES modules',
      'MongoDB, PostgreSQL or MySQL (or no database)',
      'JWT authentication with bcrypt password hashing',
      'Vitest and Supertest tests',
      'ESLint and Prettier',
      'npm and pnpm support',
      'Interactive CLI and non-interactive flags',
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author,
    isPartOf: { '@id': `${SITE_URL}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/#faq`,
    url: `${SITE_URL}/#faq`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: plainText(item.answer),
      },
    })),
    isPartOf: { '@id': `${SITE_URL}/#website` },
  },
];
