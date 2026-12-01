import { defineMiddleware } from 'astro:middleware';
import { GUARDED_ROUTES, guardKeystaticResponse } from './utils/keystaticAuth';

// Limits Keystatic's GitHub sign-in to KEYSTATIC_ALLOWED_USERS (see utils/keystaticAuth.ts).
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname.replace(/\/$/, '');
  if (import.meta.env.DEV || !GUARDED_ROUTES.has(path)) return next();
  return guardKeystaticResponse(path, await next());
});
