// Writes the rendered page into dist/index.html so search engines and slow
// connections get real content, then emits sitemap.xml and robots.txt.
import {readFileSync, rmSync, writeFileSync} from 'node:fs';
import {loadEnv} from 'vite';
import {render} from '../dist-ssr/entry-server.js';

const {VITE_SITE_URL: site} = loadEnv('production', process.cwd());
const html = readFileSync('dist/index.html', 'utf8');
if (!html.includes('<!--app-->')) throw new Error('Prerender marker missing from dist/index.html');
const app = render();
writeFileSync('dist/index.html', html.replace('<!--app-->', () => app));
// Pictures with a description are listed for image search. Decorative ones are not.
const images = new Set(
  [...app.matchAll(/<img\b[^>]*>/g)].filter(([tag]) => /\salt="[^"]+"/.test(tag)).map(([tag]) => tag.match(/\ssrc="([^"]+)"/)[1]),
);
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>${[...images].map((src) => `\n    <image:image><image:loc>${site}${src}</image:loc></image:image>`).join('')}\n  </url>\n</urlset>\n`,
);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
rmSync('dist-ssr', {recursive: true, force: true});
if (site.includes('example.com')) console.warn('\n! VITE_SITE_URL is still the placeholder. Set the real domain in .env before deploying.');
