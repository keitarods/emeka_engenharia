import { test, expect } from '@playwright/test';

test('metadados específicos são entregues nas páginas e rotas ausentes retornam 404', async ({ page, request }) => {
  const titles = new Set<string>();
  for (const path of ['/', '/trajetoria', '/contato', '/ferramentas', '/ferramentas/conversor', '/ferramentas/massa', '/ferramentas/potencia-torque']) {
    await page.goto(path);
    const title = await page.title();
    expect(title).toContain('Matheus Keitaro');
    expect(titles.has(title)).toBe(false);
    titles.add(title);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length).toBeGreaterThan(40);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description!);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  }
  const missing = await request.get('/artigos/conteudo-inexistente-seo');
  expect(missing.status()).toBe(404);
});
