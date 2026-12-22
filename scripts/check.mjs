// Finds mistakes that would break the site. Run: node scripts/check.mjs
// Errors stop a deployment. Warnings are reminders and do not.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const errors = [];
const warnings = [];
const html = readFileSync('index.html', 'utf8').replace(/<!--[\s\S]*?-->/g, ''); // ignore comments
const scripts = readdirSync('js').filter((name) => name.endsWith('.js')).map((name) => `js/${name}`);
const code = scripts.map((file) => readFileSync(file, 'utf8')).join('\n');
const matches = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((match) => match[1]))];

// 1. JavaScript syntax
for (const file of scripts) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    errors.push(`${file} has a syntax error:\n${error.stderr}`);
  }
}

// 2. Every local file used by the page exists
for (const path of matches(html, /(?:href|src)="([^"#:]+)"/g)) {
  const file = path.split('?')[0];
  if (!existsSync(file)) errors.push(`index.html uses "${file}", which does not exist.`);
}

// 3. In-page links and icons point at something real
const ids = new Set(matches(html, /\sid="([^"]+)"/g));
for (const target of matches(html, /href="#([^"]+)"/g)) {
  if (!ids.has(target)) errors.push(`index.html links to "#${target}", but nothing has that id.`);
}
for (const name of matches(code, /\bicon(?:\(|: )'([\w-]+)'/g)) {
  if (!ids.has(`i-${name}`)) errors.push(`A script uses the icon "${name}", which is not in the index.html sprite.`);
}

// 4. Structured data for search engines is valid JSON
for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { JSON.parse(json); } catch (error) { errors.push(`The structured data in index.html is not valid JSON: ${error.message}`); }
}

// 5. Your details in config.js
try {
  const config = vm.runInNewContext(`${readFileSync('js/config.js', 'utf8')}\nSITE_CONFIG`);
  for (const key of ['photo', 'resume']) {
    if (!existsSync(config[key])) errors.push(`js/config.js: ${key} points to "${config[key]}", which does not exist.`);
  }
  for (const [name, value] of Object.entries({ email: config.email, ...config.links })) {
    if (/YOUR_|example\.com/i.test(value)) warnings.push(`js/config.js: ${name} is still a placeholder, so it is hidden on the published site.`);
  }
} catch (error) {
  errors.push(`js/config.js could not be read: ${error.message}`);
}

// On GitHub, this format shows the messages on the run's summary page
const report = (level, message) => console.log(process.env.GITHUB_ACTIONS
  ? `::${level}::${message.replace(/%/g, '%25').replace(/\n/g, '%0A')}`
  : `${level.toUpperCase()}  ${message}`);

warnings.forEach((message) => report('warning', message));
errors.forEach((message) => report('error', message));
console.log(errors.length ? `\nFailed: ${errors.length} problem(s) to fix.` : `\nPassed with ${warnings.length} reminder(s).`);
process.exitCode = errors.length ? 1 : 0;
