// Reads the color tokens from public/tokens.css, the single source of the palette,
// for the places CSS variables cannot reach (meta theme-color, the favicon).
import css from '../../public/tokens.css?raw';

function parse(source: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const [, name, value] of source.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    // An alias such as var(--accent) resolves to the token declared before it.
    const alias = value.match(/^var\(--([\w-]+)\)$/);
    tokens[name] = alias ? tokens[alias[1]] : value.trim();
  }
  return tokens;
}

const tokens = parse(css);

// Value of a color token by its name without the leading dashes; fails the build on a typo.
export function token(name: string): string {
  const value = tokens[name];
  if (!value) throw new Error(`Unknown color token --${name} in public/tokens.css`);
  return value;
}
