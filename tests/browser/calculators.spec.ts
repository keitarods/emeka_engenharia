import { test, expect } from '@playwright/test';
const cases = [
  ['potencia-torque','35,01409 N·m'],
  ['polias-correias','1.476,243 mm'],
  ['engrenagens','2 :1'],
  ['cilindros','50,26548 kN'],
  ['fresamento','3.183,099 rpm'],
];
for(const [slug,expected] of cases) test(`${slug}: exemplo, entrada vazia, recuperação e responsividade`, async({page})=>{
  const errors: string[] = []; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`/ferramentas/${slug}`);
  await expect(page.locator('output')).toHaveText(expected);
  await expect(page.getByRole('heading',{name:'Como o cálculo funciona'})).toBeVisible();
  const input = page.locator('.panel input').first();
  await input.fill(''); await expect(page.locator('.calculation-result').getByRole('alert')).toBeVisible();
  await expect(page.locator('output')).toHaveCount(0);
  await page.getByRole('button',{name:'Restaurar exemplo'}).click(); await expect(page.locator('output')).toHaveText(expected);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  if(slug==='polias-correias') await page.screenshot({path:`/tmp/calculadora-${test.info().project.name}.png`,fullPage:true});
});
test('modos, decimal brasileiro e geometria impossível', async({page})=>{
  await page.goto('/ferramentas/potencia-torque');
  await page.getByRole('combobox').selectOption('power');
  await page.getByLabel('Torque no eixo (N·m)').fill('10,5');
  await expect(page.locator('output')).toHaveText('1,649336 kW');
  await page.getByRole('combobox').selectOption('rpm');
  await expect(page.getByLabel('Rotação de entrada (rpm)')).toHaveCount(0);
  await page.goto('/ferramentas/cilindros');
  await page.getByLabel('Diâmetro da haste — d (mm)').fill('80');
  await expect(page.getByRole('alert').filter({hasText:'menor'})).toBeVisible();
  await page.goto('/ferramentas/fresamento');
  await page.getByRole('combobox').selectOption('rpm');
  await expect(page.locator('.result-list')).toContainText('10 s');
});
test('catálogo filtra por categoria e busca sem acentos', async({page})=>{
  await page.goto('/ferramentas');
  await expect(page.getByRole('status')).toHaveText('7 ferramentas disponíveis');
  await page.getByRole('button',{name:'Transmissão',exact:true}).click();
  await expect(page.getByRole('status')).toHaveText('3 ferramentas disponíveis');
  await page.getByLabel('Buscar ferramenta').fill('potencia');
  await expect(page.getByRole('status')).toHaveText('1 ferramenta disponível');
  await page.getByRole('region', { name: 'Catálogo de ferramentas' }).getByRole('link').click(); await expect(page).toHaveURL(/potencia-torque$/);
  await page.getByRole('link',{name:'Todas as ferramentas'}).click();
  await page.getByLabel('Buscar ferramenta').fill('inexistente');
  await expect(page.getByText('Nenhuma ferramenta encontrada.')).toBeVisible();
});
