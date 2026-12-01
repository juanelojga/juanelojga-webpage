// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { allowedLogins, guardKeystaticResponse, issuedAccessToken } from '../keystaticAuth';

const CALLBACK = '/api/keystatic/github/oauth/callback';

function issuing(token: string): Response {
  const headers = new Headers({ Location: '/keystatic' });
  headers.append('Set-Cookie', `keystatic-gh-access-token=${token}; Path=/; SameSite=Lax`);
  headers.append('Set-Cookie', 'keystatic-gh-refresh-token=enc; Path=/; HttpOnly');
  return new Response(null, { status: 307, headers });
}

const lookup = (login: string | undefined) => async () => login;

describe('keystatic sign-in allowlist', () => {
  it('parses a comma-separated allowlist case-insensitively', () => {
    expect([...allowedLogins(' Juanelojga, other ,')]).toEqual(['juanelojga', 'other']);
  });

  it('reads the access token Keystatic sets', () => {
    expect(issuedAccessToken(issuing('ghu_abc'))).toBe('ghu_abc');
    expect(issuedAccessToken(new Response('x'))).toBeUndefined();
  });

  it('lets an allowed login through untouched', async () => {
    const response = issuing('ghu_abc');
    const result = await guardKeystaticResponse(CALLBACK, response, {
      allowed: allowedLogins('juanelojga'),
      lookupLogin: lookup('juanelojga'),
    });
    expect(result).toBe(response);
  });

  it('refuses another login and clears the cookies', async () => {
    const result = await guardKeystaticResponse(CALLBACK, issuing('ghu_abc'), {
      allowed: allowedLogins('juanelojga'),
      lookupLogin: lookup('someone-else'),
    });
    expect(result.status).toBe(403);
    expect(result.headers.getSetCookie().every(c => c.includes('Max-Age=0'))).toBe(true);
  });

  it('refuses when GitHub cannot confirm the login', async () => {
    const result = await guardKeystaticResponse(
      '/api/keystatic/github/refresh-token',
      issuing('x'),
      {
        allowed: allowedLogins('juanelojga'),
        lookupLogin: lookup(undefined),
      }
    );
    expect(result.status).toBe(403);
  });

  it('ignores responses that issue no token and other routes', async () => {
    const redirect = new Response(null, {
      status: 307,
      headers: { Location: 'https://github.com' },
    });
    expect(
      await guardKeystaticResponse(CALLBACK, redirect, { lookupLogin: lookup(undefined) })
    ).toBe(redirect);
    const other = issuing('ghu_abc');
    expect(
      await guardKeystaticResponse('/api/keystatic/tree', other, { lookupLogin: lookup(undefined) })
    ).toBe(other);
  });
});
