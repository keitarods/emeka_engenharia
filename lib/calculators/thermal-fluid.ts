import type { Calculation, Inputs, ResultValue } from './engine';
const finite = (n: number, label: string) => { if (!Number.isFinite(n)) throw new Error(`${label}: informe um número finito.`); return n; };
const positive = (n: number, label: string) => { finite(n, label); if (n <= 0) throw new Error(`${label}: o valor deve ser positivo.`); return n; };
const nonnegative = (n: number, label: string) => { finite(n, label); if (n < 0) throw new Error(`${label}: o valor não pode ser negativo.`); return n; };
const kelvin = (n: number) => positive(finite(n, 'Temperatura') + 273.15, 'Temperatura absoluta');
const v = (label: string, value: number, unit: string): ResultValue => ({ label, value, unit });
function result(values: ResultValue[], notes: string[] = []): Calculation {
  if (values.some(x => !Number.isFinite(x.value))) throw new Error('Resultado fora do intervalo numérico. Revise as entradas.');
  return { values, notes };
}

export function thermodynamics(mode: string, i: Inputs): Calculation {
  if (mode === 'heat') {
    const mass = positive(i.mass, 'Massa'), cp = positive(i.cp, 'Calor específico');
    const t1 = kelvin(i.t1), t2 = kelvin(i.t2), time = positive(i.time, 'Tempo');
    const heat = mass * cp * (t2 - t1);
    return result([v('Calor sensível', heat, 'kJ'), v('Potência térmica média', heat / time, 'kW'), v('Variação de temperatura', t2 - t1, 'K')], ['Calor positivo: aquecimento; negativo: resfriamento. Calor específico constante, sem mudança de fase nem perdas ao ambiente.']);
  }
  if (mode === 'carnot') {
    const hot = kelvin(i.hot), cold = kelvin(i.cold);
    if (hot <= cold) throw new Error('A fonte quente deve ter temperatura maior que a fonte fria.');
    return result([v('Rendimento máximo do motor', (1 - cold / hot) * 100, '%'), v('COP máximo de refrigeração', cold / (hot - cold), 'W/W'), v('COP máximo da bomba de calor', hot / (hot - cold), 'W/W')], ['Limites reversíveis de Carnot. Equipamentos reais têm desempenho inferior; não são valores de seleção de equipamento.']);
  }
  const r = positive(i.r, 'Constante específica do gás');
  if (['pressure', 'volume', 'mass', 'temperature'].includes(mode)) {
    let p = mode === 'pressure' ? 0 : positive(i.pressure, 'Pressão absoluta');
    let vol = mode === 'volume' ? 0 : positive(i.volume, 'Volume');
    let mass = mode === 'mass' ? 0 : positive(i.mass, 'Massa');
    let t = mode === 'temperature' ? 0 : kelvin(i.temperature);
    if (mode === 'pressure') p = mass * r * t / vol;
    if (mode === 'volume') vol = mass * r * t / p;
    if (mode === 'mass') mass = p * vol / (r * t);
    if (mode === 'temperature') t = p * vol / (mass * r);
    [p, vol, mass, t].forEach(n => positive(n, 'Estado calculado'));
    const outputs = { pressure: v('Pressão absoluta', p, 'kPa'), volume: v('Volume', vol, 'm³'), mass: v('Massa', mass, 'kg'), temperature: v('Temperatura', t - 273.15, '°C') };
    return result([outputs[mode as keyof typeof outputs], v('Temperatura absoluta', t, 'K'), v('Densidade', mass / vol, 'kg/m³'), v('Volume específico', vol / mass, 'm³/kg')]);
  }
  if (!['isothermal', 'isobaric', 'isochoric', 'isentropic', 'polytropic'].includes(mode)) throw new Error('Selecione um processo válido.');
  const mass = positive(i.mass, 'Massa'), p1 = positive(i.p1, 'Pressão inicial absoluta'), t1 = kelvin(i.t1);
  const cp = positive(i.cp, 'Calor específico cp');
  if (cp <= r) throw new Error('cp deve ser maior que R para que cv = cp − R seja positivo.');
  const cv = cp - r, gamma = cp / cv, vol1 = mass * r * t1 / p1;
  let t2: number, p2: number, vol2: number, work: number;
  if (mode === 'isochoric' || mode === 'isobaric') {
    t2 = kelvin(i.t2);
    vol2 = mode === 'isochoric' ? vol1 : vol1 * t2 / t1;
    p2 = mode === 'isochoric' ? p1 * t2 / t1 : p1;
    work = mode === 'isochoric' ? 0 : mass * r * (t2 - t1);
  } else {
    const ratio = positive(i.ratio, 'Razão de volumes V₂/V₁');
    const n = mode === 'isothermal' ? 1 : mode === 'isentropic' ? gamma : finite(i.exponent, 'Expoente politrópico');
    vol2 = vol1 * ratio;
    const exponent = (1 - n) * Math.log(ratio);
    t2 = t1 * Math.exp(exponent);
    p2 = p1 * Math.pow(ratio, -n);
    // expm1 evita cancelamento quando n está próximo de 1.
    work = n === 1 ? mass * r * t1 * Math.log(ratio) : mass * r * t1 * Math.expm1(exponent) / (1 - n);
  }
  [t2, p2, vol1, vol2].forEach(n => positive(n, 'Estado calculado'));
  const du = mass * cv * (t2 - t1), dh = mass * cp * (t2 - t1);
  return result([
    v('Calor transferido ao gás', mode === 'isentropic' ? 0 : du + work, 'kJ'), v('Trabalho realizado pelo gás', work, 'kJ'),
    v('Variação de energia interna', du, 'kJ'), v('Variação de entalpia', dh, 'kJ'),
    v('Temperatura final', t2 - 273.15, '°C'), v('Pressão final absoluta', p2, 'kPa'),
    v('Volume inicial', vol1, 'm³'), v('Volume final', vol2, 'm³'),
    v('Variação de entropia', mode === 'isentropic' ? 0 : mass * (cv * Math.log(t2 / t1) + r * Math.log(vol2 / vol1)), 'kJ/K'),
    v('cv', cv, 'kJ/(kg·K)'), v('Razão de calores específicos γ', gamma, '—'),
  ], ['Sistema fechado, gás ideal com cp e cv constantes, somente trabalho de fronteira quase estático. Q > 0 entra no gás; W > 0 é expansão. ΔU = Q − W. Pressões absolutas.', ...(mode === 'isentropic' ? ['Processo adiabático reversível: Q = 0 e ΔS = 0.'] : [])]);
}

// Fator de Darcy, não Fanning. Solução de Colebrook por bisseção em x = 1/√f.
export function colebrook(re: number, relativeRoughness: number): number {
  positive(re, 'Reynolds'); nonnegative(relativeRoughness, 'Rugosidade relativa');
  if (re < 4000 || relativeRoughness > .05) throw new Error('Colebrook exige Re ≥ 4000 e rugosidade relativa ≤ 0,05 nesta ferramenta.');
  let lo = 1, hi = 100;
  for (let n = 0; n < 100; n++) {
    const x = (lo + hi) / 2;
    if (x + 2 * Math.log10(relativeRoughness / 3.7 + 2.51 * x / re) > 0) hi = x; else lo = x;
  }
  return 1 / ((lo + hi) / 2) ** 2;
}
export function pressureLoss(mode: string, i: Inputs): Calculation {
  const d = positive(i.diameter, 'Diâmetro interno') / 1000;
  const length = nonnegative(i.length, 'Comprimento'), roughness = nonnegative(i.roughness, 'Rugosidade') / 1000;
  const rho = positive(i.density, 'Densidade'), mu = positive(i.viscosity, 'Viscosidade dinâmica') / 1000;
  const k = nonnegative(i.k, 'Soma dos coeficientes K'), lift = nonnegative(i.lift, 'Elevação');
  const efficiency = positive(i.efficiency, 'Rendimento') / 100;
  if (efficiency > 1) throw new Error('O rendimento deve ser maior que zero e no máximo 100%.');
  if (roughness / d > .05) throw new Error('A rugosidade deve ser no máximo 5% do diâmetro interno neste modelo.');
  const area = Math.PI * d * d / 4;
  let flow: number, speed: number;
  if (mode === 'flow') { flow = nonnegative(i.flow, 'Vazão') / 3600; speed = flow / area; }
  else if (mode === 'velocity') { speed = nonnegative(i.velocity, 'Velocidade'); flow = speed * area; }
  else throw new Error('Selecione vazão ou velocidade.');
  const re = rho * speed * d / mu, rr = roughness / d, g = 9.80665;
  let friction = 0;
  const notes: string[] = [];
  if (re === 0) notes.push('Sem escoamento: perdas e potência são zero; o fator de atrito é apresentado como zero por convenção.');
  else if (re < 2000) { friction = 64 / re; notes.push('Regime laminar: f = 64/Re.'); }
  else if (re < 4000) {
    const weight = (re - 2000) / 2000;
    friction = (1 - weight) * .032 + weight * colebrook(4000, rr);
    notes.push('Regime de transição (2000 ≤ Re < 4000): fator estimado por interpolação linear entre os limites laminar e turbulento. O escoamento é instável; não trate esta estimativa como dimensionamento definitivo.');
  } else { friction = colebrook(re, rr); notes.push('Regime turbulento: fator de Darcy pela equação de Colebrook–White.'); }
  const distributed = friction * length / d * speed ** 2 / (2 * g), local = k * speed ** 2 / (2 * g);
  const total = distributed + local, head = total + lift, hydraulic = rho * g * flow * head / 1000;
  return result([
    v('Perda de carga total', total, 'm de fluido'), v('Queda de pressão por perdas', rho * g * total / 1000, 'kPa'),
    v('Perda distribuída', distributed, 'm de fluido'), v('Perda localizada', local, 'm de fluido'),
    v('Velocidade média', speed, 'm/s'), v('Vazão volumétrica', flow * 3600, 'm³/h'), v('Vazão', flow * 1000, 'L/s'),
    v('Número de Reynolds', re, '—'), v('Fator de atrito de Darcy', friction, '—'), v('Rugosidade relativa', rr, '—'),
    v('Altura de bombeamento estimada', head, 'm de fluido'), v('Potência hidráulica', hydraulic, 'kW'), v('Potência de entrada estimada', hydraulic / efficiency, 'kW'),
  ], [...notes, 'A altura soma perdas e elevação. Considera pressões e velocidades iguais nos pontos extremos, como reservatórios abertos. Use rendimento global bomba + motor para estimar potência elétrica.']);
}
