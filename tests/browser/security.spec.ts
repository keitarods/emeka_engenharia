import { test, expect } from '@playwright/test';

test('Cabeçalhos bloqueiam enquadramento externo, base e objetos sem liberar eval', async ({ request }) => {
  for (const path of ['/', '/repositorio', '/contato', '/ferramentas']) {
    const response = await request.get(path);
    expect(response.headers()['x-frame-options']).toBe('DENY');
    const csp = response.headers()['content-security-policy'];
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain('unsafe-eval');
    expect(response.headers()['x-content-type-options']).toBe('nosniff');
  }
});

test('Nenhum arquivo privado ou artefato interno é servido por HTTP', async ({ request }) => {
  for (const path of ['/.env', '/.env.local', '/.git/config', '/.private/Profile-1.pdf', '/package-lock.json', '/supabase/seed.sql', '/docs/repositorio-engenharia.md']) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});

test('API de contato valida origem, tamanho, JSON e configuração sem expor stack', async ({ request, baseURL }) => {
  const endpoint = '/api/contato';
  const denied = await request.post(endpoint, { headers: { origin: 'https://evil.example' }, data: {} });
  expect(denied.status()).toBe(403);
  const wrongType = await request.post(endpoint, { headers: { origin: baseURL!, 'content-type': 'text/plain' }, data: '{}' });
  expect(wrongType.status()).toBe(415);
  const tooBig = await request.post(endpoint, { headers: { origin: baseURL!, 'content-type': 'application/json' }, data: 'x'.repeat(24_001) });
  expect(tooBig.status()).toBe(413);
  const malformed = await request.post(endpoint, { headers: { origin: baseURL!, 'content-type': 'application/json' }, data: '{' });
  expect(malformed.status()).toBe(400);
  expect(malformed.headers()['cache-control']).toBe('no-store');
  expect(await malformed.text()).not.toMatch(/stack|SMTP|SUPABASE|password|secret/i);
});

test('Sandbox do simulador também vale em acesso direto; calculadora continua operacional', async ({ page, request }) => {
  const response = await request.get('/repositorio/v1/planetaria.html');
  const csp = response.headers()['content-security-policy'];
  expect(csp).toContain('sandbox allow-scripts allow-downloads');
  expect(csp).not.toContain('allow-same-origin');
  expect(csp).toContain("connect-src 'none'");
  expect(csp).toContain("form-action 'none'");
  await page.goto('/repositorio/v1/planetaria.html');
  await expect(page.locator('#readings')).toContainText('-10,00 rpm');
  await page.getByRole('button', { name: 'Exemplo coroas fixas' }).click();
  await expect(page.locator('#readings')).toContainText('3,75 rpm');
  expect(await page.evaluate(() => { try { localStorage.setItem('security-probe', '1'); return false; } catch { return true; } })).toBe(true);
});

test('Desempenho: listagem não solicita vídeos, simuladores ou dependências de terceiros', async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/repositorio');
  await page.locator('.repo-card').last().scrollIntoViewIfNeeded();
  await expect(page.locator('.repo-card')).toHaveCount(4);
  expect(requests.filter(url => /\.mp4|\.html|\/modelos\/|simulator\.js/.test(url))).toEqual([]);
  expect(requests.every(url => new URL(url).origin === new URL(baseURL!).origin)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
