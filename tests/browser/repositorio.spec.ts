import {test,expect} from '@playwright/test';
const slugs=['suspensao-pneumatica','freios-hidraulicos','transmissao-planetaria','levante-amortecimento'];
const names=['Explicação','Fórmulas','Metodologia','Ferramenta','Vídeo demonstrativo'];
test('Repositório: capas, filtros e ausência de carga antecipada',async({page})=>{const requests:string[]=[];page.on('request',r=>requests.push(r.url()));await page.goto('/repositorio');await expect(page.locator('.repo-card')).toHaveCount(4);await page.locator('.repo-card').last().scrollIntoViewIfNeeded();await expect(page.locator('.repo-card img').last()).toBeVisible();expect(requests.filter(x=>/\.mp4|\.html|modelos\/|simulator\.js/.test(x))).toEqual([]);for(const img of await page.locator('.repo-card img').all()){expect(await img.getAttribute('loading')).toBe('lazy');await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThanOrEqual(960)}await page.getByRole('button',{name:'Hidráulica',exact:true}).click();await expect(page.locator('.repo-card')).toHaveCount(2);await page.getByRole('button',{name:'Todos',exact:true}).click();await expect(page.locator('.repo-card')).toHaveCount(4);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.screenshot({path:`test-results/repositorio/catalog-${test.info().project.name}.png`,fullPage:true})});
for (const slug of slugs) test(`${slug}: cinco abas, vídeo sob demanda, estado, impressão e apresentação`, async ({ page }) => {
  const errors: string[] = [], requests: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  await page.goto('/repositorio/' + slug);
  await expect(page.getByRole('tab', { name: 'Explicação', exact: true })).toHaveAttribute('aria-selected', 'true');
  expect(await page.locator('iframe').count()).toBe(0);
  expect(await page.locator('video').count()).toBe(0);
  expect(requests.some(url => url.endsWith('.mp4') || url.endsWith('.html'))).toBeFalsy();
  for (const name of names.slice(0, 3)) {
    await page.getByRole('tab', { name, exact: true }).click();
    await expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel').filter({ visible: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
  await page.getByRole('tab', { name: 'Fórmulas', exact: true }).click();
  await page.getByRole('button', { name: 'Carregar este exemplo' }).click();
  const iframe = page.locator('.repo-frame');
  await expect(iframe).toBeVisible();
  const frame = page.frameLocator('.repo-frame');
  await expect(frame.locator('svg').first()).toBeVisible();
  const raw = page.frames()[1], suspension = slug === 'suspensao-pneumatica';
  const paused = suspension ? 'window.EmekaSuspension.snapshot.paused' : '!running';
  const state = suspension ? 'JSON.stringify(window.EmekaSuspension.snapshot)' :
    'JSON.stringify({model:window.EmekaSimulator.model,angles:window.EmekaSimulator.angles,params:window.EmekaSimulator.params})';
  await expect.poll(() => raw.evaluate(paused)).toBe(true);
  // Avança antes de comparar: reiniciar o modelo ao trocar de aba deve falhar.
  await frame.getByRole('button', { name: suspension ? '+0,1 s' : 'Avançar 0,1 s', exact: true }).click();
  const checkpoint = await raw.evaluate(state);
  // Foco/Enter evita a disputa de coordenadas do Chromium ao sair de um iframe
  // recém-renderizado. As outras transições também verificam os cliques das abas.
  const formulas = page.getByRole('tab', { name: 'Fórmulas', exact: true });
  await formulas.focus();
  await formulas.press('Enter');
  await expect(formulas).toHaveAttribute('aria-selected', 'true');
  await expect(iframe).toHaveCount(1);
  await expect(iframe).toBeHidden();
  await expect.poll(() => raw.evaluate(paused)).toBe(true);
  await page.waitForTimeout(150);
  expect(await raw.evaluate(state)).toBe(checkpoint);
  await page.getByRole('tab', { name: 'Ferramenta', exact: true }).click();
  await expect(iframe).toBeVisible();
  expect(await raw.evaluate(state)).toBe(checkpoint);
  await page.screenshot({ path: `test-results/repositorio/${slug}-${test.info().project.name}.png`, fullPage: true });
  await page.getByRole('tab', { name: 'Vídeo demonstrativo', exact: true }).click();
  const video = page.locator('video');
  await expect(video).toHaveAttribute('preload', 'none');
  expect(await video.evaluate((element: HTMLVideoElement) => element.autoplay)).toBeFalsy();
  expect(await page.locator('track').getAttribute('default')).toBeNull();
  expect(requests.filter(url => /\.mp4/.test(url))).toHaveLength(0);
  await video.evaluate(async (element: HTMLVideoElement) => { await element.play(); });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: /00:.*·/ }).last().click();
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(20);
  await page.getByRole('tab', { name: 'Explicação', exact: true }).click();
  await expect(page.locator('video')).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole('tab', { name: 'Vídeo demonstrativo', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Vídeo demonstrativo', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Apresentar', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Premissas' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#panel-formulas')).toBeVisible();
  await expect(page.locator('#panel-metodologia')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Teclado e preferência de movimento reduzido',async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/repositorio/transmissao-planetaria');const tab=page.getByRole('tab',{name:'Explicação',exact:true});await tab.focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Fórmulas',exact:true})).toBeFocused();await page.keyboard.press('End');await expect(page.getByRole('tab',{name:'Vídeo demonstrativo',exact:true})).toBeFocused();expect(await page.locator('video').evaluate((el:HTMLVideoElement)=>el.paused)).toBeTruthy()});
test('Mídias: MIME, HTTP Range e política de segurança restrita',async({request})=>{for(const name of ['Planetaria_3D','Freio_Multidisco_3D','Suspensao_Pneumatica_3D','Levante_Amortecimento']){const r=await request.get('/repositorio/v1/'+name+'.mp4',{headers:{Range:'bytes=0-1023'}});expect(r.status()).toBe(206);expect(r.headers()['content-type']).toContain('video/mp4');expect(r.headers()['content-range']).toMatch(/^bytes 0-1023\//);expect((await r.body()).length).toBe(1024);const vtt=await request.get('/repositorio/v1/'+name+'.vtt');expect(vtt.headers()['content-type']).toContain('text/vtt')}const root=await request.get('/');expect(root.headers()['x-frame-options']).toBe('DENY');const tool=await request.get('/repositorio/v1/levante.html');expect(tool.headers()['content-security-policy']).toContain("frame-ancestors 'self'");expect(tool.headers()['x-frame-options']).toBeUndefined()});
test('Freios: ramal isolado, fuga, retorno, CSV e pausa entre abas',async({page})=>{await page.goto('/repositorio/freios-hidraulicos?aba=ferramenta');const f=page.frameLocator('.repo-frame');await f.getByText('Parâmetros e hipóteses editáveis').click();await f.locator('[name="fault"]').selectOption('0');await f.getByRole('button',{name:'Aplicar parâmetros'}).click();await f.getByRole('button',{name:'Liberar',exact:true}).click();const raw=page.frames()[1];await raw.evaluate('for(let i=0;i<400;i++)window.EmekaSimulator.advance(.01);window.EmekaSimulator.draw()');await expect(f.locator('[data-action="drive"]')).toBeDisabled();expect(await raw.evaluate('window.EmekaSimulator.model.free')).toBe(3);await f.getByRole('button',{name:'Valores padrão'}).click();await f.locator('[name="leak"]').fill('0.01');await f.getByRole('button',{name:'Aplicar parâmetros'}).click();await f.getByRole('button',{name:'Liberar',exact:true}).click();await raw.evaluate('for(let i=0;i<400;i++)window.EmekaSimulator.advance(.01);window.EmekaSimulator.draw()');const pressure=Number(await raw.evaluate('window.EmekaSimulator.model.p'));await raw.evaluate('for(let i=0;i<200;i++)window.EmekaSimulator.advance(.01);window.EmekaSimulator.draw()');expect(await raw.evaluate('window.EmekaSimulator.model.p')).toBeLessThan(pressure);await f.getByRole('button',{name:'Aplicar / estacionar'}).click();await raw.evaluate('for(let i=0;i<600;i++)window.EmekaSimulator.advance(.01);window.EmekaSimulator.draw()');expect(await raw.evaluate('window.EmekaSimulator.model.free')).toBe(0);const download=page.waitForEvent('download');await f.getByRole('button',{name:'Exportar CSV'}).click();expect((await download).suggestedFilename()).toContain('freios');await f.getByRole('button',{name:'Executar',exact:true}).click();const formulas=page.getByRole('tab',{name:'Fórmulas',exact:true});await formulas.focus();await formulas.press('Enter');await expect(formulas).toHaveAttribute('aria-selected','true');await expect.poll(()=>raw.evaluate('running')).toBe(false);const t=await raw.evaluate('window.EmekaSimulator.model.t');await page.waitForTimeout(150);expect(await raw.evaluate('window.EmekaSimulator.model.t')).toBe(t)});
test('Suspensão V6: equilíbrio, altura, carga, fuga e geometria preservada',async({page})=>{await page.goto('/repositorio/suspensao-pneumatica?aba=ferramenta');await expect(page.frameLocator('.repo-frame').locator('#viewport')).toBeVisible();const raw=page.frames()[1];const result=await raw.evaluate<{nominal:number[];compressed:number;recovered:number;loss:number;D:number;T:number;params:{L:number;rod:number};ratio:number}>(`(()=>{paused=true;for(let i=0;i<3000;i++)step(.01);B.forEach(state);const nominal=B.map(b=>b.h);loadTest(1.2);step(.01);const compressed=B[0].h;for(let i=0;i<4000;i++)step(.01);B.forEach(state);const recovered=B[0].h;B[0].leaking=true;step(.01);const loss=B[0].loss;return {nominal,compressed,recovered,loss,D,T,params:{...x},ratio:x.L/x.rod}})()`);expect(result.nominal[0]).toBeGreaterThan(220);expect(result.nominal[0]).toBeLessThan(235);expect(result.compressed).toBeLessThan(result.nominal[0]);expect(result.recovered).toBeGreaterThan(result.compressed);expect(result.loss).toBeGreaterThan(0);expect(result.D).toBe(165);expect(result.T).toBe(30);expect(result.params.L).toBe(160);expect(result.params.rod).toBe(200);expect(result.ratio).toBe(.8);await raw.evaluate('window.EmekaSuspension.preset();paused=true');expect(await raw.evaluate('window.EmekaSuspension.snapshot.P')).toBe(6.4);await raw.evaluate('for(let i=0;i<141;i++)window.EmekaSuspension.advance()');expect(await raw.evaluate('factor')).toBe(1.2);await raw.evaluate('for(let i=141;i<361;i++)window.EmekaSuspension.advance()');expect(await raw.evaluate('factor')).toBe(1)});
test('Bieleta incorporada: sincronização e aplicação sob sandbox',async({page})=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/repositorio/suspensao-pneumatica?aba=ferramenta');await expect(page.frameLocator('.repo-frame').locator('#pages')).toBeVisible();const raw=page.frames()[1];await page.frameLocator('.repo-frame').locator('#pages').getByRole('button',{name:'Bieleta',exact:true}).click();const nested=page.frameLocator('.repo-frame').frameLocator('#linkcalc');await expect(nested.locator('#inputL')).toHaveValue('160');await nested.locator('#inputA').fill('210');await page.frameLocator('.repo-frame').getByRole('button',{name:'Aplicar calculadora e reiniciar'}).click();await expect.poll(()=>raw.evaluate('window.EmekaSuspension.snapshot.params.rod')).toBe(210);expect(errors).toEqual([])});
test('Levante: comandos, previsão, comparação, parâmetros inválidos e CSV',async({page})=>{await page.goto('/repositorio/levante-amortecimento?aba=ferramenta');const f=page.frameLocator('.repo-frame');await f.getByRole('button',{name:'Subir',exact:true}).click();const raw=page.frames()[1];await raw.evaluate('for(let i=0;i<100;i++)window.EmekaSimulator.advance(.01);window.EmekaSimulator.draw()');expect(await raw.evaluate('window.EmekaSimulator.model.x')).toBeGreaterThan(.19);await f.getByRole('button',{name:'Sustentar',exact:true}).click();await f.getByRole('button',{name:'Prever avanço'}).click();await expect(f.locator('#comparison')).toContainText('22,83');await f.getByRole('button',{name:'Comparar acumuladores'}).click();await expect(f.locator('#comparison')).toContainText('Com acumuladores');await expect(f.locator('#comparison')).toContainText('Sem acumuladores');await f.getByText('Parâmetros e hipóteses editáveis').click();await f.locator('[name="rod"]').fill('100');await f.getByRole('button',{name:'Aplicar parâmetros'}).click();await expect(f.locator('#status')).toContainText('haste deve ser menor');const d=page.waitForEvent('download');await f.getByRole('button',{name:'Exportar CSV'}).click();expect((await d).suggestedFilename()).toContain('levante')});
test('Planetária: entradas e fonte editáveis sem trocar o trem',async({page})=>{await page.goto('/repositorio/transmissao-planetaria?aba=ferramenta');const f=page.frameLocator('.repo-frame');await f.getByRole('button',{name:'Exemplo coroas fixas'}).click();const raw=page.frames()[1];expect(await raw.evaluate('window.EmekaSimulator.model.output')).toBe(3.75);await f.getByRole('button',{name:'Exemplo coroa móvel'}).click();await raw.evaluate('window.EmekaSimulator.advance(.1)');const beforeReverse=await raw.evaluate('window.EmekaSimulator.angles');await f.getByRole('button',{name:'Inverter sentido'}).click();expect(await raw.evaluate('window.EmekaSimulator.angles')).toEqual(beforeReverse);await raw.evaluate('window.EmekaSimulator.advance(.1)');expect(await raw.evaluate('window.EmekaSimulator.angles.input')).toBeCloseTo(0);await f.getByRole('button',{name:'Inverter sentido'}).click();await f.getByText('Parâmetros e hipóteses editáveis').click();await f.locator('[name="motor"]').selectOption('hydraulic');await f.getByRole('button',{name:'Aplicar parâmetros'}).click();expect(await raw.evaluate('window.EmekaSimulator.params.zs2')).toBe(20);expect(await raw.evaluate('window.EmekaSimulator.model.input')).toBe(180);await f.locator('[name="zr"]').fill('71');await f.getByRole('button',{name:'Aplicar parâmetros'}).click();await expect(f.locator('#status')).toHaveClass('error')});

test('Consumo dos quatro acionamentos e orientação dos circuitos',async({page,request})=>{
 for(const id of ['freios','levante','suspensao','planetaria']){
  const url='/repositorio/v1/'+id+'.html';
  expect((await request.get(url)).headers()['x-robots-tag']).toBe('noindex');
  await page.goto(url);
  const panel=page.locator('#energy');
  await expect(panel).toContainText('0,0000 Wh');
  if(id==='suspensao'){
   await page.evaluate('reset(true);paused=true;for(let i=0;i<200;i++)step(.01);draw()');
  }else{
   if(id!=='planetaria'){
    await page.locator(id==='freios'?'[data-action=release]':'[data-action=extend]').click();
    await expect(page.locator('#flow-note')).not.toBeEmpty();
    await expect(page.locator('#scene [data-flow=active]').first()).toBeAttached();
   }
   await page.locator('#step').click();
  }
  await expect(panel.locator('b').nth(1)).not.toHaveText('0,0000 Wh');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`test-results/energy-${id}-${test.info().project.name}.png`});
 }
});
