import { test, expect } from '@playwright/test';

test('termodinâmica: todos os modos, validação física e recuperação', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/ferramentas/termodinamica');
  await expect(page.getByRole('heading', { name: 'Calculadora termodinâmica', exact: true })).toBeVisible();
  const modes = await page.getByRole('combobox').locator('option').evaluateAll(options => options.map(o => (o as HTMLOptionElement).value));
  expect(modes).toHaveLength(11);
  for (const mode of modes) {
    await page.getByRole('combobox').selectOption(mode);
    await expect(page.locator('output')).toBeVisible();
    await expect(page.locator('.calculation-result').getByRole('alert')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.getByLabel('Temperatura da fonte fria').fill('-273,15');
  await expect(page.locator('.calculation-result').getByRole('alert')).toBeVisible();
  await expect(page.locator('output')).toHaveCount(0);
  await page.getByRole('button', { name: 'Restaurar exemplo' }).click();
  await expect(page.locator('output')).toBeVisible();
  await page.getByRole('combobox').selectOption('isothermal');
  await page.getByLabel('Razão de volumes').fill('0,5');
  await expect(page.locator('output')).toContainText('-');
  await page.screenshot({ path: `/tmp/termodinamica-${test.info().project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test('perda de carga: modos, zero, erro, transição e responsividade', async ({ page }) => {
  await page.goto('/ferramentas/perda-de-carga');
  await expect(page.locator('output')).toBeVisible();
  await expect(page.getByText('Regime turbulento:', { exact: false })).toBeVisible();
  await page.getByLabel('Vazão volumétrica (m³/h)').fill('0');
  await expect(page.locator('output')).toHaveText('0 m de fluido');
  await page.getByRole('combobox').selectOption('velocity');
  await page.getByLabel('Velocidade média (m/s)').fill('0,06');
  await expect(page.getByText('Regime de transição', { exact: false })).toBeVisible();
  await page.getByLabel('Diâmetro interno (mm)').fill('0');
  await expect(page.locator('.calculation-result').getByRole('alert')).toBeVisible();
  await expect(page.locator('output')).toHaveCount(0);
  await page.getByRole('button', { name: 'Restaurar exemplo' }).click();
  await expect(page.locator('output')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/perda-carga-${test.info().project.name}.png`, fullPage: true });
});

test('catálogo encontra as novas ferramentas e contato não expõe o provedor', async ({ page }) => {
  await page.goto('/ferramentas');
  await page.getByLabel('Buscar ferramenta').fill('termodinamica');
  await expect(page.getByRole('status')).toHaveText('1 ferramenta disponível');
  await page.getByRole('region', { name: 'Catálogo de ferramentas' }).getByRole('link').click();
  await expect(page).toHaveURL(/termodinamica$/);
  await page.goto('/ferramentas');
  await page.getByLabel('Buscar ferramenta').fill('perda de carga');
  await page.getByRole('region', { name: 'Catálogo de ferramentas' }).getByRole('link').click();
  await expect(page).toHaveURL(/perda-de-carga$/);
  await page.goto('/contato');
  await expect(page.getByText('Seus dados serão usados apenas para responder à sua mensagem.')).toBeVisible();
  await expect(page.getByText(/Brevo|identificador criptográfico/)).toHaveCount(0);
});
