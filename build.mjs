// Builds the static site: src/pages/*.html + site.config.json -> docs/ (served by GitHub Pages).
// No dependencies. Run with `node build.mjs`.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));

// effectiveDate is the one place the policy date lives. It stays null until the
// first outside tester joins; then set it (e.g. "January 5, 2027") and rebuild.
if (config.effectiveDate !== null && !(typeof config.effectiveDate === 'string' && config.effectiveDate.trim())) {
  throw new Error('site.config.json: effectiveDate must be a date string or null');
}
config.effectiveLine = config.effectiveDate
  ? `Effective ${config.effectiveDate}`
  : 'Draft. Not yet in effect. The effective date is set when the app opens to its first outside testers.';
const pagesDir = join(root, 'src', 'pages');
const outDir = join(root, 'docs');

const NAV = [
  ['privacy.html', 'Privacy'],
  ['terms.html', 'Terms'],
  ['contact.html', 'Contact'],
  ['delete-account.html', 'Delete account'],
];

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fill(text) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in config)) throw new Error(`Unknown placeholder {{${key}}}`);
    return escapeHtml(String(config[key]));
  });
}

function layout({ file, title, description, body }) {
  const nav = NAV.map(
    ([href, label]) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`,
  ).join('\n        ');
  const pageTitle = file === 'index.html' ? config.appName : `${title} | ${config.appName}`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="stylesheet" href="assets/site.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="index.html">${escapeHtml(config.appName)}</a>
      <nav aria-label="Pages">
        ${nav}
      </nav>
    </header>
    <main>
${body.trim()}
    </main>
    <footer class="site-footer">
      <p>${escapeHtml(config.appName)} · <a href="mailto:${escapeHtml(config.supportEmail)}">${escapeHtml(config.supportEmail)}</a></p>
    </footer>
  </body>
</html>
`;
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'src', 'assets'), join(outDir, 'assets'), { recursive: true });
// Serve the files as they are; no Jekyll processing on GitHub Pages.
writeFileSync(join(outDir, '.nojekyll'), '');

for (const file of readdirSync(pagesDir).filter((name) => name.endsWith('.html'))) {
  const source = readFileSync(join(pagesDir, file), 'utf8').replace(/\r\n/g, '\n');
  const header = source.match(/^<!--\s*title:\s*(.+?)\s*\|\s*description:\s*(.+?)\s*-->\n/);
  if (!header) throw new Error(`${file}: first line must be <!-- title: ... | description: ... -->`);
  const html = layout({
    file,
    title: fill(header[1]),
    description: fill(header[2]),
    body: fill(source.slice(header[0].length)),
  });
  writeFileSync(join(outDir, file), html);
  console.log(`built docs/${file}`);
}
