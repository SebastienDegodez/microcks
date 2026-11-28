// Compiles messages/{locale}.json to src/lib/paraglide with the same options as the Vite plugin.
import { compile } from '@inlang/paraglide-js';
import { i18n } from '../i18n.config.js';

await compile(i18n);
