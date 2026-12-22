// Copies the site into _site/, ready to publish. Your source files are not changed.
// GitHub Actions runs this for you. To try it: node scripts/build.mjs
//   SITE_VERSION  replaces every ?v= number, so visitors always get the newest files
//   SITE_URL      the site's full address, which link previews and search engines need
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const version = (process.env.SITE_VERSION || Date.now().toString(36)).slice(0, 8);
const siteUrl = (process.env.SITE_URL || '').replace(/\/*$/, '/');

rmSync('_site', { recursive: true, force: true });
mkdirSync('_site');
for (const folder of ['assets', 'css', 'js']) cpSync(folder, `_site/${folder}`, { recursive: true });

let html = readFileSync('index.html', 'utf8').replace(/\?v=[\w.-]+"/g, `?v=${version}"`);
if (siteUrl !== '/') {
  html = html
    .replace('<meta property="og:image" content="assets/', `<meta property="og:image" content="${siteUrl}assets/`)
    .replace('</title>', `</title>\n  <link rel="canonical" href="${siteUrl}">\n  <meta property="og:url" content="${siteUrl}">`);
}
writeFileSync('_site/index.html', html);

console.log(`Built _site/ (version ${version}${siteUrl === '/' ? '' : `, ${siteUrl}`})`);
