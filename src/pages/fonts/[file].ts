import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import type { APIRoute, GetStaticPaths } from 'astro';

// Publishes the body font (IBM Plex Sans 400 and 600, the same @fontsource files the site bundles)
// at stable URLs, so the demo pages of the project repos can load it: /fonts/ibm-plex-sans.css
// plus the woff2 files it points to. The site itself keeps using the hashed bundle.
const pkg = join(process.cwd(), 'node_modules/@fontsource/ibm-plex-sans');
const stylesheet = ['400.css', '600.css']
  .map((file) => readFileSync(join(pkg, file), 'utf8'))
  .join('\n')
  // woff2 only, next to the stylesheet.
  .replace(/, url\([^)]+\.woff\) format\('woff'\)/g, '')
  .replaceAll('url(./files/', 'url(./');
const fonts = [...stylesheet.matchAll(/url\(\.\/([^)]+\.woff2)\)/g)].map((match) => match[1]);

export const getStaticPaths: GetStaticPaths = () =>
  ['ibm-plex-sans.css', ...fonts].map((file) => ({ params: { file } }));

export const GET: APIRoute = ({ params }) => {
  const file = params.file ?? '';
  if (file.endsWith('.css')) return new Response(stylesheet, { headers: { 'Content-Type': 'text/css' } });
  return new Response(readFileSync(join(pkg, 'files', file)), { headers: { 'Content-Type': 'font/woff2' } });
};
