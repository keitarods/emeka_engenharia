export type Inputs = Record<string, number>;
export type ResultValue = { label: string; value: number; unit: string };
export type Calculation = { values: ResultValue[]; notes: string[] };

function positive(value: number, label: string) {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`${label}: informe um número positivo e finito.`);
  return value;
}
function nonnegative(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${label}: informe um número maior ou igual a zero.`);
  return value;
}
function teeth(value: number, label: string, minimum = 1) {
  positive(value, label);
  if (!Number.isSafeInteger(value) || value < minimum) throw new Error(`${label}: informe um inteiro a partir de ${minimum}.`);
  return value;
}
function result(values: ResultValue[], notes: string[] = []): Calculation {
  if (values.some(item => !Number.isFinite(item.value))) throw new Error('Resultado fora do intervalo numérico. Revise as entradas.');
  return { values, notes };
}
function value(label: string, number: number, unit: string): ResultValue { return { label, value: number, unit }; }

export function parseInput(raw: string): number {
  const trimmed = raw.trim();
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?$/.test(trimmed)) throw new Error('Preencha todos os campos com números. Use vírgula ou ponto decimal, sem separador de milhar.');
  const number = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(number)) throw new Error('Informe números finitos.');
  return number;
}

export function shaft(mode: string, input: Inputs): Calculation {
  let power: number, torque: number, rpm: number;
  if (mode === 'torque') {
    power = positive(input.power, 'Potência'); rpm = positive(input.rpm, 'Rotação');
    torque = power * 1000 / (rpm * 2 * Math.PI / 60);
  } else if (mode === 'power') {
    torque = positive(input.torque, 'Torque'); rpm = positive(input.rpm, 'Rotação');
    power = torque * (rpm * 2 * Math.PI / 60) / 1000;
  } else if (mode === 'rpm') {
    power = positive(input.power, 'Potência'); torque = positive(input.torque, 'Torque');
    rpm = power * 1000 / torque * 60 / (2 * Math.PI);
  } else throw new Error('Selecione uma grandeza válida para calcular.');
  const results = {
    torque: value('Torque no eixo', torque, 'N·m'),
    power: value('Potência mecânica no eixo', power, 'kW'),
    rpm: value('Rotação do eixo', rpm, 'rpm'),
  };
  return result([results[mode as keyof typeof results], ...Object.entries(results).filter(([key]) => key !== mode).map(([, item]) => item), value('Velocidade angular', rpm * 2 * Math.PI / 60, 'rad/s')]);
}

export function belt(input: Inputs): Calculation {
  const d1 = positive(input.driver, 'Diâmetro da polia motora');
  const d2 = positive(input.driven, 'Diâmetro da polia movida');
  const c = positive(input.center, 'Distância entre centros');
  const n1 = positive(input.rpm, 'Rotação de entrada');
  if (c <= (d1 + d2) / 2) throw new Error('A distância entre centros deve superar a soma dos raios das polias.');
  // Geometria exata das tangentes externas e arcos de duas circunferências.
  const delta = Math.abs(d2 - d1) / 2;
  const alpha = Math.asin(delta / c);
  const length = 2 * c * Math.sqrt(1 - (delta / c) ** 2) + Math.PI * (d1 + d2) / 2 + 2 * delta * alpha;
  return result([
    value('Comprimento geométrico da correia', length, 'mm'),
    value('Rotação da polia movida', n1 * d1 / d2, 'rpm'),
    value('Relação i = n₁/n₂', d2 / d1, ':1'),
    value('Velocidade linear da correia', Math.PI * (d1 / 1000) * n1 / 60, 'm/s'),
    value('Abraçamento na polia menor', (Math.PI - 2 * alpha) * 180 / Math.PI, '°'),
  ]);
}

export function gears(input: Inputs): Calculation {
  const m = positive(input.module, 'Módulo');
  const z1 = teeth(input.driverTeeth, 'Dentes da engrenagem motora', 3);
  const z2 = teeth(input.drivenTeeth, 'Dentes da engrenagem movida', 3);
  const rpm = positive(input.rpm, 'Rotação de entrada');
  const d1 = m * z1, d2 = m * z2;
  return result([
    value('Relação i = z₂/z₁', z2 / z1, ':1'),
    value('Rotação de saída — módulo', rpm * z1 / z2, 'rpm'),
    value('Distância nominal entre centros', (d1 + d2) / 2, 'mm'),
    value('Diâmetro primitivo — motora', d1, 'mm'),
    value('Diâmetro primitivo — movida', d2, 'mm'),
    value('Diâmetro externo — motora', d1 + 2 * m, 'mm'),
    value('Diâmetro externo — movida', d2 + 2 * m, 'mm'),
    value('Diâmetro de pé nominal — motora', d1 - 2.5 * m, 'mm'),
    value('Diâmetro de pé nominal — movida', d2 - 2.5 * m, 'mm'),
    value('Passo circular', Math.PI * m, 'mm'),
  ], ['As engrenagens externas giram em sentidos opostos.', ...(Math.min(z1, z2) < 18 ? ['Há engrenagem com menos de 18 dentes: pode ocorrer rebaixo/interferência no perfil padrão de 20°. As dimensões nominais não validam a fabricação ou o engrenamento.'] : [])]);
}

export function cylinder(input: Inputs): Calculation {
  const d = positive(input.bore, 'Diâmetro do pistão');
  const rod = positive(input.rod, 'Diâmetro da haste');
  const supply = nonnegative(input.pressure, 'Pressão de alimentação');
  const back = nonnegative(input.backPressure, 'Contrapressão');
  if (rod >= d) throw new Error('O diâmetro da haste deve ser menor que o diâmetro do pistão.');
  const cap = Math.PI * d ** 2 / 4;
  const annular = Math.PI * (d - rod) * (d + rod) / 4;
  // 1 bar = 0,1 N/mm². Cada resultado representa um sentido de alimentação distinto.
  const extend = (supply * cap - back * annular) * .1;
  const retract = (supply * annular - back * cap) * .1;
  return result([
    value('Força líquida ideal no avanço', extend / 1000, 'kN'),
    value('Força líquida ideal no retorno', retract / 1000, 'kN'),
    value('Área plena do pistão', cap, 'mm²'),
    value('Área anular', annular, 'mm²'),
  ], extend <= 0 || retract <= 0 ? ['Um resultado nulo ou negativo indica que as pressões informadas não geram força líquida positiva naquele sentido.'] : []);
}

export function milling(mode: string, input: Inputs): Calculation {
  const diameter = positive(input.diameter, 'Diâmetro efetivo de corte');
  const feed = positive(input.feedPerTooth, 'Avanço por dente');
  const z = teeth(input.teeth, 'Dentes efetivos');
  const length = positive(input.length, 'Percurso de corte');
  let rpm: number, cuttingSpeed: number;
  if (mode === 'cuttingSpeed') {
    cuttingSpeed = positive(input.cuttingSpeed, 'Velocidade de corte');
    rpm = cuttingSpeed * 1000 / (Math.PI * diameter);
  } else if (mode === 'rpm') {
    rpm = positive(input.rpm, 'Rotação');
    cuttingSpeed = Math.PI * diameter * rpm / 1000;
  } else throw new Error('Selecione um modo válido de fresamento.');
  const tableFeed = feed * rpm * z;
  return result([
    value('Rotação calculada', rpm, 'rpm'),
    value('Velocidade de corte', cuttingSpeed, 'm/min'),
    value('Avanço da mesa', tableFeed, 'mm/min'),
    value('Avanço por revolução', feed * z, 'mm/volta'),
    value('Tempo ideal em corte', length / tableFeed * 60, 's'),
  ]);
}
