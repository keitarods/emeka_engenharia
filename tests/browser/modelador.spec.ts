import { test, expect } from '@playwright/test';

test('modelador apresenta CAD e CAE, metadados e acesso ao aplicativo', async ({ page }) => {
  await page.goto('/ferramentas/modelador');
  await expect(page).toHaveTitle('Emeka Modelador: software CAD e CAE para engenharia');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /modelagem CAD e análise CAE/);
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /modelador\/opengraph-image/);
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(data.about.name).toBe('Emeka Modelador');
  const buttons = page.getByRole('link', { name: 'Conhecer a ferramenta' });
  await expect(buttons).toHaveCount(3);
  for (const button of await buttons.all()) await expect(button).toHaveAttribute('href', 'https://cadcae.emekaengenharia.com.br/');
  await page.locator('summary').filter({ hasText: 'Qual é a diferença entre CAD e CAE?' }).click();
  await expect(page.locator('details[open]')).toContainText('São perspectivas complementares');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('modelador.png'), fullPage: true });
});

test('um único player avança pelas quatro cenas e respeita movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ferramentas/modelador');
  const video = page.locator('video');
  await expect(video).toHaveCount(1);
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('paused', true);
  for (const scene of [2, 3, 4, 1]) {
    await video.dispatchEvent('ended');
    await expect(video).toHaveAttribute('src', `/videos/ecena_${scene}.mp4`);
  }
  await expect(page.locator('.modelador-player button')).toHaveCount(0);
  await expect(video).toHaveJSProperty('paused', true);
  await video.dispatchEvent('error');
  await expect(page.getByRole('status')).toContainText('Não foi possível carregar o vídeo de fundo');
  await video.dispatchEvent('ended');
  await expect(page.getByRole('status')).toHaveCount(0);
});
