/**
 * Restricts Keystatic's GitHub sign-in to an allowlist of GitHub logins.
 *
 * Keystatic hands out its GitHub token only from two API routes: the OAuth callback and the
 * token refresh. Both are checked here: if the token belongs to someone not on the list, the
 * cookies are cleared and the request is refused, so the admin never loads for them. (Saving
 * already requires write access to the repo; this keeps everyone else out of the UI too.)
 *
 * KEYSTATIC_ALLOWED_USERS: comma-separated GitHub logins. Defaults to the repo owner.
 */

export const GUARDED_ROUTES = new Set([
  '/api/keystatic/github/oauth/callback',
  '/api/keystatic/github/refresh-token',
  '/api/keystatic/github/repo-not-found',
]);
const ACCESS_COOKIE = 'keystatic-gh-access-token';
const REFRESH_COOKIE = 'keystatic-gh-refresh-token';

export function allowedLogins(
  raw = process.env.KEYSTATIC_ALLOWED_USERS ?? 'juanelojga'
): Set<string> {
  return new Set(
    raw
      .split(',')
      .map(login => login.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function issuedAccessToken(response: Response): string | undefined {
  for (const header of response.headers.getSetCookie()) {
    const [pair] = header.split(';');
    const index = pair.indexOf('=');
    if (pair.slice(0, index).trim() === ACCESS_COOKIE) {
      return decodeURIComponent(pair.slice(index + 1).trim());
    }
  }
  return undefined;
}

export async function githubLogin(token: string): Promise<string | undefined> {
  const res = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'keystatic-allowlist',
    },
  });
  if (!res.ok) return undefined;
  const user = (await res.json()) as { login?: string };
  return user.login?.toLowerCase();
}

export function refuse(): Response {
  const expire = (name: string) => `${name}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
  const headers = new Headers({ 'Content-Type': 'text/plain; charset=utf-8' });
  headers.append('Set-Cookie', expire(ACCESS_COOKIE));
  headers.append('Set-Cookie', expire(REFRESH_COOKIE));
  return new Response('This GitHub account is not allowed to edit this site.', {
    status: 403,
    headers,
  });
}

/**
 * Pass Keystatic's response through only if any GitHub token it issues belongs to an allowed
 * login. Responses that issue no token (redirects to GitHub, errors) pass unchanged.
 */
export async function guardKeystaticResponse(
  pathname: string,
  response: Response,
  {
    allowed = allowedLogins(),
    lookupLogin = githubLogin,
  }: { allowed?: Set<string>; lookupLogin?: (token: string) => Promise<string | undefined> } = {}
): Promise<Response> {
  if (!GUARDED_ROUTES.has(pathname.replace(/\/$/, ''))) return response;
  const token = issuedAccessToken(response);
  if (!token) return response;
  const login = await lookupLogin(token);
  return login && allowed.has(login) ? response : refuse();
}
