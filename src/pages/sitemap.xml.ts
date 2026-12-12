// sitemap.xml built from the same data the pages use, so new projects and notes are listed automatically.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { proyectos } from '../lib/datos';
import { url } from '../lib/url';

export const GET: APIRoute = async ({ site }) => {
  const notas = await getCollection('laboratorio');
  const paths = [
    '/', '/proyectos/', '/servicios/', '/laboratorio/', '/sobre-mi/', '/contacto/',
    ...proyectos.map((p) => `/proyectos/${p.slug}/`),
    ...notas.map((n) => `/laboratorio/${n.id}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map((p) => `  <url><loc>${new URL(url(p), site)}</loc></url>`).join('\n') + '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
