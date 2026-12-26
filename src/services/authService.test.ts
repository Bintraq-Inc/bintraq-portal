import { beforeEach, expect, test, vi } from 'vitest';

type Call = { path: string; token: string | undefined; credentials: string | undefined };

let calls: Call[];
let validToken: number;
let me: { username: string; role: string; permissions: string[] };

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  vi.resetModules(); // the token lives in module memory
  calls = [];
  validToken = 1;
  me = { username: 'a', role: 'operator', permissions: ['records.edit', 'messages.mark_read'] };
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace('/api/v1', '');
    const token = (init.headers as Record<string, string>)['X-CSRFToken'];
    calls.push({ path, token, credentials: init.credentials });
    if (path === '/auth/csrf/') return json({ csrfToken: `t${validToken}` });
    if (path === '/auth/me/') return json(me);
    if (token !== `t${validToken}`) return json({ detail: 'CSRF Failed', code: 'csrf_failed' }, 403);
    if (path === '/auth/login/') validToken += 1;
    return json({});
  });
});

test('login uses the token from the response body and replaces it afterwards', async () => {
  const { login } = await import('@/services/authService');
  const { markMessageRead } = await import('@/services/resources');
  await login({ username: 'a', password: 'b' });
  await markMessageRead(4);
  expect(calls.map((c) => [c.path, c.token])).toEqual([
    ['/auth/csrf/', undefined],
    ['/auth/login/', 't1'],
    ['/auth/csrf/', undefined],
    ['/auth/me/', undefined],
    ['/messages/4/mark-read/', 't2'],
  ]);
  expect(calls.every((c) => c.credentials === 'include')).toBe(true);
});

test('after a page reload the token is fetched before the first change', async () => {
  const { markMessageRead } = await import('@/services/resources');
  await markMessageRead(4);
  expect(calls.map((c) => c.path)).toEqual(['/auth/csrf/', '/messages/4/mark-read/']);
});

test('a rotated token is replaced and the request retried once', async () => {
  const { markMessageRead } = await import('@/services/resources');
  await markMessageRead(4);
  validToken = 9;
  await markMessageRead(5);
  expect(calls.slice(2).map((c) => c.token)).toEqual(['t1', undefined, 't9']);
});

test.each([
  ['viewer', ['monitoring.view'], 'viewer'],
  ['something_new', ['monitoring.view'], 'viewer'],
  ['operator', ['records.edit'], 'staff'],
])('%s maps to the right role and mark-read comes only from the API', async (role, permissions, expected) => {
  me = { username: 'a', role, permissions };
  const { getCurrentUser } = await import('@/services/authService');
  const user = await getCurrentUser();
  expect(user?.role).toBe(expected);
  expect(user?.permissions.includes('records.edit')).toBe(expected === 'staff');
  expect(user?.permissions).not.toContain('messages.mark_read');
});
