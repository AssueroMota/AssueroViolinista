import { readFile, writeFile } from 'node:fs/promises';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { profile } from '../src/profile.js';

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const title = profile.name + ' | Violinista para eventos' + (profile.city ? ' em ' + profile.city : '');
const description = 'Violino ao vivo com ' + profile.name + ' para casamentos, recepções e eventos corporativos'
  + (profile.city ? ' em ' + profile.city : '') + '. Consulte disponibilidade e orçamento.';
const configuredUrl = process.env.SITE_URL || profile.siteUrl;
const site = configuredUrl ? new URL('/', configuredUrl) : null;
if (site && !['https:', 'http:'].includes(site.protocol)) {
  throw new Error('SITE_URL deve ser um endereço HTTP ou HTTPS.');
}

const schema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Violino ao vivo para eventos',
  serviceType: 'Música ao vivo para casamentos, recepções e eventos corporativos',
  description,
  provider: {
    '@type': 'Person',
    name: profile.name,
    jobTitle: 'Violinista',
    ...(site && { url: site.href }),
    ...(Object.values(profile.socials).some(Boolean) && { sameAs: Object.values(profile.socials).filter(Boolean) }),
  },
  ...(profile.city && { areaServed: profile.city }),
  ...(site && { url: site.href }),
};

const shareImage = site && new URL('/capa-compartilhamento.jpg', site).href;
const metadata = [
  '<meta name="twitter:card" content="summary_large_image">',
  ...(site ? [
    '<link rel="canonical" href="' + escape(site.href) + '">',
    '<meta property="og:url" content="' + escape(site.href) + '">',
    '<meta property="og:image" content="' + escape(shareImage) + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Violino">',
  ] : []),
  '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>',
].join('\n    ');

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { App } = await server.ssrLoadModule('/src/App.jsx');
  const html = await readFile('dist/index.html', 'utf8');
  const output = html
    .replaceAll('Assuero | Violinista para eventos', () => escape(title))
    .replaceAll('Violino ao vivo com Assuero para casamentos, recepções e eventos corporativos. Consulte disponibilidade e orçamento.', () => escape(description))
    .replace('<!-- public-metadata -->', () => metadata)
    .replace('<div id="root"></div>', () => '<div id="root">' + renderToString(React.createElement(App)) + '</div>');
  await writeFile('dist/index.html', output);

  const robots = 'User-agent: *\nAllow: /\n';
  if (site) {
    const sitemap = new URL('/sitemap.xml', site).href;
    await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'
      + escape(site.href) + '</loc></url></urlset>\n');
    await writeFile('dist/robots.txt', robots + 'Sitemap: ' + sitemap + '\n');
  } else {
    await writeFile('dist/robots.txt', robots);
  }
} finally {
  await server.close();
}
