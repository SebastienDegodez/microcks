import { json, redirect } from '@sveltejs/kit';
import { sequence, type Handle } from '@sveltejs/kit/hooks';
import { getAuthInfo, getSessionToken } from '#lib/server/auth.js';
import { refreshServices } from '#lib/server/store.js';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

const PUBLIC_PREFIXES = ['/api/auth/', '/login', '/_app/'];

/**
 * Resolves the UI language of the request (cookie `microcks-locale`, then Accept-Language, then English) and writes it
 * to `<html lang dir>`. The locale is scoped to the request (AsyncLocalStorage): never keep it in a module variable.
 * No URL strategy, so the request is not rewritten.
 */
const localeHandle: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ locale }) =>
    resolve(event, {
      transformPageChunk: ({ html }) => html.replace('%lang%', locale).replace('%dir%', getTextDirection(locale))
    })
  );

/**
 * Guard for the UI server. When Microcks enforces authentication, API calls need the session cookie and documents
 * redirect to the login page. The backend stays the source of truth: it re-verifies the token on each proxied call.
 */
const authHandle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url;
  if (PUBLIC_PREFIXES.some((p) => pathname === p.replace(/\/$/, '') || pathname.startsWith(p))) {
    return resolve(event);
  }

  const info = await getAuthInfo();
  if (!info.enabled) {
    await refreshServices();
    return resolve(event);
  }

  const token = getSessionToken(event.cookies);
  if (token) {
    event.locals.token = token;
    await refreshServices(token);
    return resolve(event);
  }

  if (pathname.startsWith('/api/')) {
    return json({ message: 'Authentication required' }, { status: 401 });
  }
  if (event.request.headers.get('accept')?.includes('text/html')) {
    redirect(303, '/login');
  }
  return resolve(event);
};

export const handle = sequence(localeHandle, authHandle);
