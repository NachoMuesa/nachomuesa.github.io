import type { APIRoute } from 'astro';
import { token } from '../lib/tokens';

// The favicon is built from the color tokens so it follows the palette. One icon for both themes:
// the dark theme's amber line on its own navy tile reads on light and dark browser tabs alike.
export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${token('ink', 'dark')}"/><polyline points="5,23 12,17 18,20 27,8" fill="none" stroke="${token('accent', 'dark')}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
