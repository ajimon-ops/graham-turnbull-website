/**
 * Builds a self-contained static preview (relative URLs, no API calls) from `dist/`
 * so the site can be hosted under any sub-path, e.g. a private share link.
 * Usage: npm run build:static && node scripts/make-preview.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'dist';
const OUT = 'preview';
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(OUT);

function toRel(url, prefix) {
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  const m = url.match(/^([^?#]*)([?#].*)?$/);
  let p = m[1];
  const rest = m[2] ?? '';
  if (p.endsWith('/')) p += 'index.html';
  else if (!path.extname(p)) p += '/index.html';
  return prefix + p.slice(1) + rest;
}

for (const f of files) {
  if (f.endsWith('.html')) {
    const rel = path.relative(OUT, f);
    const depth = rel.split(path.sep).length - 1;
    const prefix = depth ? '../'.repeat(depth) : './';
    let html = fs.readFileSync(f, 'utf8');
    html = html.replace(/\b(href|src|action|poster)="(\/[^"]*)"/g, (_, a, u) => `${a}="${toRel(u, prefix)}"`);
    html = html.replace(/\bsrcset="([^"]*)"/g, (_, v) => `srcset="${v.split(',').map((s) => { const [u, ...d] = s.trim().split(/\s+/); return [toRel(u, prefix), ...d].join(' '); }).join(', ')}"`);
    html = html.replace(/url\((['"]?)(\/[^)'"]+)\1\)/g, (_, q, u) => `url(${q}${toRel(u, prefix)}${q})`);
    html = html.replace('<head>', '<head><meta name="gt-preview" content="1"><meta name="robots" content="noindex">');
    // Prefetch module tries absolute routes; not needed in preview
    fs.writeFileSync(f, html);
  } else if (f.endsWith('.css')) {
    const css = fs.readFileSync(f, 'utf8').replace(/url\((['"]?)\/(fonts|_astro)\//g, (_, q, d) => `url(${q}../${d}/`);
    fs.writeFileSync(f, css);
  }
}
for (const junk of ['sitemap-index.xml', 'sitemap-0.xml', 'robots.txt']) fs.rmSync(path.join(OUT, junk), { force: true });
console.log('preview ready:', walk(OUT).length, 'files');
