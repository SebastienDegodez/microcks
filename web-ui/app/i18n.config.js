/**
 * Paraglide options, shared by the Vite plugin and `npm run i18n` (svelte-check runs without Vite and needs the
 * generated src/lib/paraglide). UI messages live in messages/{locale}.json.
 * No locale in the URL: mock URLs and /api/** never move. The choice lives in a cookie, then the browser language.
 *
 * @type {import('@inlang/paraglide-js').CompilerOptions}
 */
export const i18n = {
  project: './project.inlang',
  outdir: './src/lib/paraglide',
  emitTsDeclarations: true,
  strategy: ['cookie', 'preferredLanguage', 'baseLocale'],
  cookieName: 'microcks-locale'
};
