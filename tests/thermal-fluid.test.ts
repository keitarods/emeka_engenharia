import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colebrook, pressureLoss, thermodynamics } from '../lib/calculators/thermal-fluid';
import type { Calculation } from '../lib/calculators/engine';
const close = (a: number, b: number, tolerance = 1e-9) => assert.ok(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const get = (c: Calculation, label: string) => c.values.find(x => x.label === label)!.value;
const gas = { mass: 1, r: .287, cp: 1.005, p1: 100, t1: 26.85, t2: 126.85, ratio: 2 };
const pipe = { diameter: 50, length: 30, roughness: .045, density: 998.2, viscosity: 1.002, k: 2, lift: 0, efficiency: 70, flow: 10 };

test('gás ideal: quatro inversões do mesmo estado e temperatura absoluta', () => {
  const i = { mass: 1, r: .287, temperature: 26.85, volume: 1, pressure: 86.1 };
  close(get(thermodynamics('pressure', i), 'Pressão absoluta'), 86.1);
  close(get(thermodynamics('volume', i), 'Volume'), 1);
  close(get(thermodynamics('mass', i), 'Massa'), 1);
  close(get(thermodynamics('temperature', i), 'Temperatura'), 26.85);
  assert.throws(() => thermodynamics('pressure', { ...i, temperature: -273.15 }));
  assert.throws(() => thermodynamics('temperature', { ...i, pressure: 0 }));
});
test('calor sensível: aquecimento, resfriamento, potência e equilíbrio', () => {
  const i = { mass: 2, cp: 4.18, t1: 20, t2: 80, time: 60 };
  close(get(thermodynamics('heat', i), 'Calor sensível'), 501.6);
  close(get(thermodynamics('heat', i), 'Potência térmica média'), 8.36);
  close(get(thermodynamics('heat', { ...i, t1: 80, t2: 20 }), 'Calor sensível'), -501.6);
  close(get(thermodynamics('heat', { ...i, t2: 20 }), 'Calor sensível'), 0);
  assert.throws(() => thermodynamics('heat', { ...i, time: 0 }));
});
test('processos: referências e fechamento da primeira lei', () => {
  const iso = thermodynamics('isothermal', gas);
  close(get(iso, 'Trabalho realizado pelo gás'), 86.1 * Math.log(2));
  close(get(iso, 'Variação de energia interna'), 0);
  close(get(iso, 'Pressão final absoluta'), 50);
  const bar = thermodynamics('isobaric', gas);
  close(get(bar, 'Trabalho realizado pelo gás'), 28.7);
  close(get(bar, 'Calor transferido ao gás'), 100.5);
  const vol = thermodynamics('isochoric', gas);
  close(get(vol, 'Trabalho realizado pelo gás'), 0);
  close(get(vol, 'Calor transferido ao gás'), 71.8);
  close(get(vol, 'Pressão final absoluta'), 100 * 4 / 3);
  for (const mode of ['isothermal', 'isobaric', 'isochoric', 'isentropic', 'polytropic']) {
    for (const ratio of [.5, 1, 2]) {
      const c = thermodynamics(mode, { ...gas, ratio, exponent: 1.3 });
      close(get(c, 'Calor transferido ao gás') - get(c, 'Trabalho realizado pelo gás'), get(c, 'Variação de energia interna'));
      close(get(c, 'Pressão final absoluta') * get(c, 'Volume final'), gas.mass * gas.r * (get(c, 'Temperatura final') + 273.15));
    }
  }
  const ad = thermodynamics('isentropic', gas);
  close(get(ad, 'Variação de entropia'), 0);
  close(get(ad, 'Calor transferido ao gás'), 0);
  assert.ok(get(ad, 'Temperatura final') < gas.t1);
});
test('politrópico: limite n=1 e proximidade numérica reproduzem isotérmico', () => {
  const expected = get(thermodynamics('isothermal', gas), 'Trabalho realizado pelo gás');
  for (const exponent of [1, 1 + 1e-12, 1 - 1e-12]) close(get(thermodynamics('polytropic', { ...gas, exponent }), 'Trabalho realizado pelo gás'), expected);
  assert.throws(() => thermodynamics('isothermal', { ...gas, cp: gas.r }));
  assert.throws(() => thermodynamics('polytropic', { ...gas, exponent: 1e308, ratio: .5 }));
});
test('Carnot: limites de 600 K e 300 K e temperaturas inválidas', () => {
  const c = thermodynamics('carnot', { hot: 326.85, cold: 26.85 });
  close(get(c, 'Rendimento máximo do motor'), 50);
  close(get(c, 'COP máximo de refrigeração'), 1);
  close(get(c, 'COP máximo da bomba de calor'), 2);
  assert.throws(() => thermodynamics('carnot', { hot: 20, cold: 20 }));
  assert.throws(() => thermodynamics('carnot', { hot: 20, cold: -273.15 }));
});
test('Colebrook: referência e resíduo independente da equação', () => {
  close(colebrook(100000, .0001), .01851386607747164);
  for (const re of [4000, 10000, 1e6, 1e8]) for (const rr of [0, .0001, .01, .05]) {
    const f = colebrook(re, rr);
    close(1 / Math.sqrt(f) + 2 * Math.log10(rr / 3.7 + 2.51 / (re * Math.sqrt(f))), 0);
  }
});
test('perda laminar reproduz Hagen–Poiseuille independentemente da rugosidade', () => {
  const c = pressureLoss('velocity', { ...pipe, diameter: 10, length: 2, density: 1000, viscosity: 1, velocity: .1, k: 0 });
  close(get(c, 'Número de Reynolds'), 1000);
  close(get(c, 'Fator de atrito de Darcy'), .064);
  // Δp = 32 μ L v / D² = 64 Pa.
  close(get(c, 'Queda de pressão por perdas'), .064);
});
test('perdas: soma, potência, conversão de vazão, modos equivalentes e desnível separado', () => {
  const c = pressureLoss('flow', pipe);
  close(get(c, 'Perda de carga total'), get(c, 'Perda distribuída') + get(c, 'Perda localizada'));
  const speed = get(c, 'Velocidade média');
  const other = pressureLoss('velocity', { ...pipe, velocity: speed });
  close(get(other, 'Perda de carga total'), get(c, 'Perda de carga total'));
  close(get(c, 'Vazão'), 10 / 3.6);
  const lifted = pressureLoss('flow', { ...pipe, lift: 10 });
  close(get(lifted, 'Perda de carga total'), get(c, 'Perda de carga total'));
  close(get(lifted, 'Altura de bombeamento estimada'), get(c, 'Perda de carga total') + 10);
  close(get(lifted, 'Potência de entrada estimada') * .7, get(lifted, 'Potência hidráulica'));
  assert.ok(pressureLoss('flow', { ...pipe, roughness: .1 }).values[0].value > c.values[0].value);
});
test('vazão zero, transição sinalizada, continuidade e entradas físicas inválidas', () => {
  const zero = pressureLoss('flow', { ...pipe, flow: 0, lift: 10 });
  close(get(zero, 'Perda de carga total'), 0); close(get(zero, 'Potência de entrada estimada'), 0);
  const atRe = (re: number) => pressureLoss('velocity', { ...pipe, diameter: 10, density: 1000, viscosity: 1, velocity: re / 10000 });
  assert.ok(atRe(3000).notes.some(s => s.includes('transição')));
  for (const boundary of [2000, 4000]) close(get(atRe(boundary - 1e-6), 'Fator de atrito de Darcy'), get(atRe(boundary + 1e-6), 'Fator de atrito de Darcy'), 1e-8);
  for (const invalid of [{ diameter: 0 }, { viscosity: 0 }, { efficiency: 101 }, { efficiency: 0 }, { k: -1 }, { roughness: 5 }, { flow: -1 }, { lift: -1 }]) assert.throws(() => pressureLoss('flow', { ...pipe, ...invalid }));
});
