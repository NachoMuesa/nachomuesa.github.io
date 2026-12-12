// Reads the color tokens from public/tokens.css, the single source of the palette,
// for the places CSS variables cannot reach (meta theme-color, the favicon).
import css from '../../public/tokens.css?raw';

export type Theme = 'light' | 'dark';

function parse(declarations: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const [, name, value] of declarations.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    // An alias such as var(--accent) resolves to the token declared before it.
    const alias = value.match(/^var\(--([\w-]+)\)$/);
    tokens[name] = alias ? tokens[alias[1]] : value.trim();
  }
  return tokens;
}

// Declarations of the rule with exactly this selector (see the header of tokens.css).
function block(selector: string): string {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, found, body] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (found.trim() === selector) return body;
  }
  throw new Error(`No "${selector}" rule in public/tokens.css`);
}

const themes: Record<Theme, Record<string, string>> = {
  light: parse(block(':root')),
  dark: parse(block(":root[data-theme='dark']")),
};

// Value of a color token in one theme, by its name without the leading dashes; fails the build on a typo.
export function token(name: string, theme: Theme): string {
  const value = themes[theme][name];
  if (!value) throw new Error(`Unknown color token --${name} (${theme}) in public/tokens.css`);
  return value;
}
