import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FAQ_ITEMS, SITE } from '@/data/site';
import {
  SITE_DESCRIPTION,
  SITE_IMAGE,
  SITE_TITLE,
  SITE_URL,
  getStructuredData,
} from '@/lib/seo';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

describe('SEO metadata', () => {
  it('keeps the title within the 50-60 character SERP window', () => {
    expect(SITE_TITLE.length).toBeGreaterThanOrEqual(50);
    expect(SITE_TITLE.length).toBeLessThanOrEqual(60);
    expect(SITE_TITLE).toContain('Express 5');
    expect(SITE_TITLE).toContain('Starter Kit');
  });

  it('keeps the description within the 150-160 character window', () => {
    expect(SITE_DESCRIPTION.length).toBeGreaterThanOrEqual(150);
    expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(SITE_DESCRIPTION).toContain('Express 5 starter kit');
    expect(SITE_DESCRIPTION).toContain('JWT auth');
  });

  it('uses an absolute HTTPS production URL without a trailing slash', () => {
    expect(SITE_URL).toMatch(/^https:\/\/[^/]+$/);
    expect(SITE_IMAGE).toBe(`${SITE_URL}/og-image.png`);
  });

  it('keeps index.html in sync with the title, description and canonical URL', () => {
    expect(html).toContain(`<title>${escapeHtml(SITE_TITLE)}</title>`);
    expect(html).toContain(`content="${escapeHtml(SITE_DESCRIPTION)}"`);
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
    expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
    expect(html).toContain(`<meta property="og:image" content="${SITE_IMAGE}" />`);
    expect(html).toContain(`<meta name="twitter:image" content="${SITE_IMAGE}" />`);
    expect(html).toContain('<meta name="robots" content="index, follow, max-image-preview:large" />');
  });

  it('leaves placeholders for the prerender step', () => {
    expect(html).toContain('<!--app-html-->');
    expect(html).toContain('<!--seo-structured-data-->');
    expect(html).toContain('<!--seo-font-preload-->');
    expect(html).not.toContain('application/ld+json');
  });
});

describe('structured data', () => {
  const data = getStructuredData();
  const byType = (type: string) => data.find((entry) => entry['@type'] === type);

  it('describes the website, the app and the FAQ', () => {
    expect(data.map((entry) => entry['@type'])).toEqual([
      'WebSite',
      'SoftwareApplication',
      'FAQPage',
    ]);
    for (const entry of data) {
      expect(entry['@context']).toBe('https://schema.org');
    }
  });

  it('publishes the software details with a free offer', () => {
    const app = byType('SoftwareApplication');
    expect(app?.name).toBe(SITE.name);
    expect(app?.softwareVersion).toBe(SITE.version);
    expect(app?.applicationCategory).toBe('DeveloperApplication');
    expect(app?.downloadUrl).toBe(SITE.npm);
    expect(app?.codeRepository).toBe(SITE.github);
    expect(app?.image).toBe(SITE_IMAGE);
    expect(app?.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'USD' });
    expect(app?.author).toMatchObject({ '@type': 'Person', name: SITE.author });
  });

  it('turns every FAQ item into a plain-text question and answer', () => {
    const faq = byType('FAQPage');
    const questions = faq?.mainEntity as Array<{
      '@type': string;
      name: string;
      acceptedAnswer: { '@type': string; text: string };
    }>;
    expect(questions).toHaveLength(FAQ_ITEMS.length);
    questions.forEach((question, index) => {
      expect(question['@type']).toBe('Question');
      expect(question.name).toBe(FAQ_ITEMS[index]?.question);
      expect(question.acceptedAnswer['@type']).toBe('Answer');
      expect(question.acceptedAnswer.text.length).toBeGreaterThan(40);
      expect(question.acceptedAnswer.text).not.toContain('`');
    });
  });

  it('serializes safely for an inline script tag', () => {
    const json = JSON.stringify(data).replace(/</g, '\\u003c');
    expect(json).not.toContain('</script');
  });
});
