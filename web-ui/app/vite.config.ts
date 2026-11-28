import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { i18n } from './i18n.config.js';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({ adapter: adapter() }),
    // UI messages (messages/{locale}.json) compiled to typed functions in src/lib/paraglide.
    paraglideVitePlugin(i18n)
  ],
  // The design-system package is consumed from source: let Vite compile its Svelte files.
  ssr: { noExternal: ['@microcks/deep-ink'] },
  server: { fs: { allow: ['..'] } }
});
