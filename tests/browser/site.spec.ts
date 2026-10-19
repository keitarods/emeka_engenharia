import { test, expect } from '@playwright/test';
test('início, responsividade e navegação para ferramentas', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/'); await expect(page.getByRole('heading',{level:1})).toContainText('prática');
  const photo = page.locator('.hero-shot');
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const ratio = await photo.evaluate((img: HTMLImageElement) => { const box=img.getBoundingClientRect(); return box.width/box.height; });
  expect(Math.abs(ratio - 1672/941)).toBeLessThan(.003);
  await page.screenshot({path: `/tmp/engenharia-${test.info().project.name}.png`,fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('link',{name:'Explorar ferramentas'}).click();
  await expect(page).toHaveURL(/ferramentas$/);
  expect(errors).toEqual([]);
});
test('conversor interativo e erro de entrada', async ({ page }) => {
  await page.goto('/ferramentas/conversor'); await expect(page.locator('output')).toHaveText('1 m');
  await page.getByLabel('Grandeza').selectOption('pressao');
  await page.getByRole('combobox',{name:'De',exact:true}).selectOption('MPa');
  await page.getByRole('combobox',{name:'Para',exact:true}).selectOption('bar');
  await page.getByLabel('Valor de entrada').fill('2'); await expect(page.locator('output')).toHaveText('20 bar');
  await page.getByLabel('Valor de entrada').fill(''); await expect(page.locator('.tool-grid').getByRole('alert')).toContainText('Informe um valor');
});
test('massa, tubo inválido e densidade personalizada', async ({ page }) => {
  await page.goto('/ferramentas/massa'); await expect(page.locator('output')).toHaveText('78,5 kg');
  await page.getByRole('combobox',{name:'Perfil',exact:true}).selectOption('tubo-redondo');
  await page.getByLabel('Espessura (mm)',{exact:true}).fill('50'); await expect(page.locator('.tool-grid').getByRole('alert')).toContainText('metade do diâmetro');
  await page.getByLabel('Espessura (mm)',{exact:true}).fill('5');
  await page.getByLabel('Densidade utilizada').fill('2700'); await expect(page.locator('output')).toHaveText('4,029093 kg');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('contato não configurado e conteúdo ausente', async ({ page,request }) => {
  await page.goto('/contato'); await expect(page.getByRole('button',{name:'Enviar mensagem'})).toBeDisabled();
  await expect(page.getByText('Envio indisponível enquanto')).toBeVisible();
  const response=await request.get('/projetos/nao-publicado'); expect(response.status()).toBe(404);
  const forbidden=await request.post('/api/contato',{data:{},headers:{origin:'https://outro.test'}}); expect(forbidden.status()).toBe(403);
  await page.goto('/trajetoria'); await expect(page.getByRole('heading', {name:'Da fábrica à robótica.'})).toBeVisible();
});

test('trajetória por ano, expansão por clique e teclado, foto e PDF reais', async ({ page, request }) => {
  await page.goto('/trajetoria');
  const years = await page.locator('.career-year > h3').allTextContents();
  expect(years).toEqual(['2012','2014','2016','2017','2019','2020','2022','2023','2024','2026']);
  const mba = page.locator('#ano-2022 details').filter({hasText:'MBA em Data Science & Analytics'});
  await expect(mba).not.toHaveAttribute('open', '');
  await mba.locator('summary').click();
  await expect(mba.locator('.event-content')).toBeVisible();
  await expect(mba.locator('.event-content')).toContainText('maio de 2022');
  await mba.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(mba.locator('.event-content')).not.toBeVisible();
  await page.keyboard.press('Space');
  await expect(mba.locator('.event-content')).toBeVisible();
  const robotics = page.locator('#ano-2024 details');
  await robotics.locator('summary').click();
  await expect(robotics.locator('.event-content')).toContainText('outubro de 2024');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('img', {name:'Retrato de Matheus Keitaro'})).toBeVisible();
  await expect.poll(() => page.locator('.journey-photo img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const pdf = await request.get('/documents/matheus-keitaro-linkedin.pdf');
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-');
  await page.screenshot({path:`/tmp/trajetoria-${test.info().project.name}.png`,fullPage:true});
});

test('linha do tempo funciona sem JavaScript', async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false,baseURL:test.info().project.use.baseURL});
  const page = await context.newPage();
  await page.goto('/trajetoria');
  const event = page.locator('#ano-2012 details');
  await event.locator('summary').click();
  await expect(event.locator('.event-content')).toContainText('agosto de 2012');
  await expect(event.locator('.event-content')).toBeVisible();
  await context.close();
});
