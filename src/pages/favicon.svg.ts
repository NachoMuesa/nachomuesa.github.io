import type { APIRoute } from 'astro';
import { token } from '../lib/tokens';

// The favicon is built from the color tokens so it follows the palette.
export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${token('ink')}"/><polyline points="5,23 12,17 18,20 27,8" fill="none" stroke="${token('accent')}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
