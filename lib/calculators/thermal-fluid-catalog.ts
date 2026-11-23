import type { Calculator, Field } from './catalog';
const field = (key: string, label: string, unit: string, initial: string, hint?: string): Field => ({ key, label, unit, initial, hint });
const mass = field('mass', 'Massa', 'kg', '1');
const r = field('r', 'Constante específica do gás — R', 'kJ/(kg·K)', '0,287', 'Exemplo aproximado para ar seco. Use a constante específica do seu gás, não a constante universal.');
const cp = field('cp', 'Calor específico a pressão constante — cp', 'kJ/(kg·K)', '1,005', 'Exemplo aproximado para ar seco próximo da temperatura ambiente.');
const temperature = field('temperature', 'Temperatura', '°C', '25');
const pressure = field('pressure', 'Pressão absoluta', 'kPa', '101,325', 'Não use pressão manométrica: some a pressão atmosférica local antes de calcular.');
const volume = field('volume', 'Volume', 'm³', '1');
const t1 = field('t1', 'Temperatura inicial', '°C', '25');
const t2 = field('t2', 'Temperatura final', '°C', '125');
const process = [mass, r, cp, field('p1', 'Pressão inicial absoluta', 'kPa', '101,325'), t1];
const ratio = field('ratio', 'Razão de volumes — V₂/V₁', '—', '2', 'Maior que 1: expansão; entre 0 e 1: compressão.');
export const thermalFluidCalculators: Calculator[] = [
  {
    slug: 'termodinamica', title: 'Calculadora termodinâmica', category: 'Termodinâmica',
    description: 'Gás ideal, calor sensível, balanços de energia e entropia em cinco processos e limites de Carnot.',
    instructions: 'Selecione o cálculo. Informe temperaturas em °C, pressões absolutas em kPa e propriedades do material nas condições de operação. O cálculo converte temperaturas para kelvin internamente.',
    fields: [], modes: [
      { key: 'pressure', label: 'Gás ideal — calcular pressão', fields: [mass, r, temperature, volume] },
      { key: 'volume', label: 'Gás ideal — calcular volume', fields: [mass, r, temperature, pressure] },
      { key: 'mass', label: 'Gás ideal — calcular massa', fields: [pressure, volume, r, temperature] },
      { key: 'temperature', label: 'Gás ideal — calcular temperatura', fields: [pressure, volume, mass, r] },
      { key: 'heat', label: 'Calor sensível e potência térmica', fields: [mass, field('cp', 'Calor específico do material', 'kJ/(kg·K)', '4,18', 'Exemplo aproximado para água líquida. Sem ebulição ou congelamento.'), t1, { ...t2, initial: '80' }, field('time', 'Duração do aquecimento ou resfriamento', 's', '60')] },
      { key: 'isothermal', label: 'Processo isotérmico — temperatura constante', fields: [...process, ratio] },
      { key: 'isobaric', label: 'Processo isobárico — pressão constante', fields: [...process, t2] },
      { key: 'isochoric', label: 'Processo isocórico — volume constante', fields: [...process, t2] },
      { key: 'isentropic', label: 'Processo isentrópico — adiabático reversível', fields: [...process, ratio] },
      { key: 'polytropic', label: 'Processo politrópico — pVⁿ constante', fields: [...process, ratio, field('exponent', 'Expoente politrópico — n', '—', '1,3', 'n = 1 reproduz o processo isotérmico; n = 0, o isobárico.')] },
      { key: 'carnot', label: 'Carnot — rendimento e COP máximos', fields: [field('hot', 'Temperatura da fonte quente', '°C', '100'), field('cold', 'Temperatura da fonte fria', '°C', '20')] },
    ],
    formulas: [
      'T [K] = T [°C] + 273,15; pV = mRT; ρ = m/V',
      'Calor sensível: Q = mcΔT; potência térmica média = Q/tempo',
      'Gás ideal: cv = cp − R; γ = cp/cv; ΔU = mcv(T₂ − T₁); ΔH = mcp(T₂ − T₁)',
      'Primeira lei (sistema fechado): Q = ΔU + W; ΔS = m[cv ln(T₂/T₁) + R ln(V₂/V₁)]',
      'Isotérmico: T₂ = T₁; p₂ = p₁V₁/V₂; W = mRT₁ ln(V₂/V₁)',
      'Isobárico: p₂ = p₁; V₂/V₁ = T₂/T₁; W = mR(T₂ − T₁)',
      'Isocórico: V₂ = V₁; p₂/p₁ = T₂/T₁; W = 0',
      'Politrópico: p₂ = p₁(V₁/V₂)ⁿ; T₂ = T₁(V₂/V₁)¹⁻ⁿ; W = mR(T₂ − T₁)/(1 − n); n = 1 usa o limite isotérmico',
      'Isentrópico: n = γ; Q = 0; ΔS = 0',
      'Carnot: η = 1 − Tfria/Tquente; COPfrio = Tfria/(Tquente − Tfria); COPquente = Tquente/(Tquente − Tfria)',
      'Nas fórmulas: T em K, p em kPa, V em m³, m em kg, R/cp/cv em kJ/(kg·K), Q/W/U/H em kJ.',
    ],
    assumptions: 'Modelo de gás ideal com calores específicos constantes e processos quase estáticos de sistema fechado, sem variações de energia cinética/potencial nem trabalho de eixo. A razão de volumes define compressão ou expansão. Calor sensível usa propriedades constantes e não inclui calor latente. Não calcula propriedades de vapor, qualidade de mistura, gases reais, refrigerantes ou ciclos Rankine completos. Carnot é um limite teórico. Consulte propriedades adequadas à temperatura; os exemplos não são dados universais de materiais.',
    sources: [
      { title: 'OpenStax — processos termodinâmicos', url: 'https://openstax.org/books/university-physics-volume-2/pages/3-4-thermodynamic-processes' },
      { title: 'NASA — compressão isentrópica e calores específicos', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/isentrophic-compression/' },
      { title: 'OpenStax — ciclo de Carnot', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-5-the-carnot-cycle' },
    ],
  },
  {
    slug: 'perda-de-carga', title: 'Calculadora de perda de carga', category: 'Mecânica dos fluidos',
    description: 'Perdas distribuídas e localizadas, Reynolds, fator de Darcy e estimativa de potência de bombeamento.',
    instructions: 'Informe vazão ou velocidade e o diâmetro interno real do tubo. Use densidade e viscosidade na temperatura de operação. Some os coeficientes K dos acessórios, todos referidos à velocidade neste diâmetro.',
    modes: [
      { key: 'flow', label: 'Conheço a vazão volumétrica', fields: [field('flow', 'Vazão volumétrica', 'm³/h', '10')] },
      { key: 'velocity', label: 'Conheço a velocidade média', fields: [field('velocity', 'Velocidade média', 'm/s', '1,5')] },
    ],
    fields: [
      field('diameter', 'Diâmetro interno', 'mm', '50', 'Use o diâmetro interno, não o diâmetro nominal comercial.'),
      field('length', 'Comprimento reto da tubulação', 'm', '30'),
      field('roughness', 'Rugosidade absoluta — ε', 'mm', '0,045', 'Valor ilustrativo; depende do material, fabricação, idade e incrustação. Zero representa tubo hidraulicamente liso.'),
      field('density', 'Densidade do fluido — ρ', 'kg/m³', '998,2', 'Exemplo aproximado para água a 20 °C. Não há atualização automática por temperatura.'),
      field('viscosity', 'Viscosidade dinâmica — μ', 'mPa·s', '1,002', '1 mPa·s = 1 cP. Exemplo aproximado para água a 20 °C. Não inserir viscosidade cinemática em cSt.'),
      field('k', 'Soma dos coeficientes de acessórios — ΣK', '—', '2', 'Some quantidade × K de cada curva, válvula, entrada e saída. Consulte o fabricante; não duplique perdas por comprimento equivalente.'),
      field('lift', 'Elevação entre os pontos extremos', 'm', '0', 'Desnível positivo para bombeamento ascendente; não faz parte da perda por atrito.'),
      field('efficiency', 'Rendimento global de bombeamento', '%', '70', 'Maior que 0 e até 100. Para potência elétrica, use o produto dos rendimentos da bomba e do motor.'),
    ],
    formulas: [
      'A = πD²/4; v = Q/A; Re = ρvD/μ; g = 9,80665 m/s²',
      'Laminar (Re < 2000): f = 64/Re',
      'Turbulento (Re ≥ 4000): 1/√f = −2 log₁₀[ε/(3,7D) + 2,51/(Re√f)] — Colebrook–White resolvida numericamente',
      'Transição: interpolação linear entre f(2000) = 0,032 e f(4000) de Colebrook, apenas estimativa',
      'Perda distribuída: hf = f(L/D)v²/(2g); localizada: hK = ΣK v²/(2g)',
      'Perda total: hL = hf + hK; queda de pressão: Δp = ρghL',
      'Altura estimada: H = hL + Δz; potência hidráulica = ρgQH; potência de entrada = ρgQH/η',
      'Conversões internas: mm ÷ 1000 → m; m³/h ÷ 3600 → m³/s; mPa·s ÷ 1000 → Pa·s; W ÷ 1000 → kW.',
    ],
    assumptions: 'Um trecho circular de diâmetro constante, completamente cheio, com fluido newtoniano incompressível, propriedades constantes e escoamento permanente e desenvolvido. Fator de Darcy (quatro vezes o de Fanning). Rugosidade relativa limitada a 0,05. Acessórios usam a mesma velocidade de referência. Não resolve redes, canais abertos, gases compressíveis, golpe de aríete, NPSH ou cavitação. A potência pressupõe pressões e velocidades iguais nos extremos e elevação não negativa; não seleciona bomba nem inclui margem de projeto. Na transição, os valores são estimativas, não uma correlação universal.',
    sources: [
      { title: 'EPA — EPANET e métodos de perda de carga', url: 'https://www.epa.gov/water-research/epanet' },
      { title: 'EPA — manual de hidráulica SWMM (Darcy, Colebrook e transição)', url: 'https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100S9AS.TXT' },
    ],
  },
];
