import { test, expect } from '@playwright/test';

test('cliente e recrutador encontram caminhos completos e a marca carrega', async ({ page, request }) => {
  await page.goto('/');
  const logo = page.locator('header .brand-wordmark');
  await expect(logo).toHaveAttribute('alt', 'Emeka Engenharia');
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /emeka_logo/);
  await page.getByRole('link', { name: 'Conheça minha atuação' }).click();
  await expect(page).toHaveURL(/atuacao$/);
  await page.getByRole('link', { name: 'Conversar sobre meu projeto' }).click();
  await expect(page.getByRole('link', { name: 'Conversar pelo LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/matheuskeitaro/');
  await page.goto('/');
  await page.getByRole('link', { name: 'Consultar o perfil profissional' }).click();
  await expect(page.getByRole('heading', { name: 'A experiência, em poucas linhas.' })).toBeVisible();
  await expect(page.locator('.professional-overview')).toContainText('MBA em Data Science');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const path of ['/artigos', '/projetos']) {
    const response = await request.get(path);
    expect(await response.text()).toContain('noindex');
  }
});
