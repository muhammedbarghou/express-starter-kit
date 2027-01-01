// Injects the server-rendered app and JSON-LD structured data into the built
// index.html so crawlers and no-JS visitors get the full page on first byte.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const templatePath = path.join(root, 'dist', 'index.html');
const serverDir = path.join(root, '.ssr-tmp');

const template = await fs.readFile(templatePath, 'utf8');
const assetNames = await fs.readdir(path.join(root, 'dist', 'assets'));
const { render, getStructuredData } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
);

// Preload the two Latin fonts used above the fold so they arrive before first
// paint and do not shift the hero text when they swap in.
const fontPreloads = assetNames
  .filter((name) => /^(outfit|jetbrains-mono)-latin-wght-normal-[^/]+\.woff2$/.test(name))
  .map(
    (name) =>
      `<link rel="preload" href="/assets/${name}" as="font" type="font/woff2" crossorigin />`
  )
  .join('\n    ');

const appHtml = render();
if (!template.includes('<!--app-html-->')) {
  throw new Error('dist/index.html is missing the <!--app-html--> placeholder.');
}
if (!template.includes('<!--seo-structured-data-->')) {
  throw new Error('dist/index.html is missing the <!--seo-structured-data--> placeholder.');
}
if (!template.includes('<!--seo-font-preload-->')) {
  throw new Error('dist/index.html is missing the <!--seo-font-preload--> placeholder.');
}

const jsonLd = getStructuredData()
  .map((entry) => {
    const json = JSON.stringify(entry, null, 2).replace(/</g, '\\u003c');
    return `<script type="application/ld+json">\n${json}\n    </script>`;
  })
  .join('\n    ');

const html = template
  .replace('<!--seo-font-preload-->', fontPreloads)
  .replace('<!--app-html-->', appHtml)
  .replace('<!--seo-structured-data-->', jsonLd);

await fs.writeFile(templatePath, html);
await fs.rm(serverDir, { recursive: true, force: true });

console.log(
  `Prerendered ${appHtml.length.toLocaleString()} chars of HTML and ${getStructuredData().length} JSON-LD blocks into dist/index.html`
);
