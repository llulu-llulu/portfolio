import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const base = process.env.PAGES_BASE || '/';
export default defineConfig({
  site: process.env.PAGES_SITE || 'https://llulu-llulu.github.io',
  base,
  output: 'static',
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
});
