// @ts-check
import process from 'node:process';
import { defineConfig } from 'astro/config';

// GitHub Pages serves project repos under /<repo-name>/.
// The deploy workflow sets BASE_PATH from the repository name; locally it defaults to "/".
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://nachomuesa.github.io',
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'ignore',
});
