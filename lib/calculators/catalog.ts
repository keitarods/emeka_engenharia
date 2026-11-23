import { thermodynamics, pressureLoss } from './thermal-fluid';
import { thermalFluidCalculators } from './thermal-fluid-catalog';
import { belt, cylinder, gears, milling, shaft, type Inputs } from './engine';

export type CalculatorSlug = 'potencia-torque' | 'polias-correias' | 'engrenagens' | 'cilindros' | 'fresamento' | 'termodinamica' | 'perda-de-carga';
export type Field = { key: string; label: string; unit: string; initial: string; hint?: string };
export type Calculator = {
  slug: CalculatorSlug; title: string; category: string; description: string;
  instructions: string; fields: Field[];
  modes?: { key: string; label: string; fields: Field[] }[];
  formulas: string[]; assumptions: string;
  sources: { title: string; url: string }[];
};
const rpm: Field = { key: 'rpm', label: 'Rotação de entrada', unit: 'rpm', initial: '1500' };
const power: Field = { key: 'power', label: 'Potência mecânica', unit: 'kW', initial: '5,5', hint: 'Potência disponível no eixo, não o consumo elétrico.' };
const torque: Field = { key: 'torque', label: 'Torque no eixo', unit: 'N·m', initial: '35' };

export const calculators: Calculator[] = [
  ...thermalFluidCalculators,
  {
    slug: 'potencia-torque', title: 'Potência, torque e rotação', category: 'Transmissão',
    description: 'Calcule uma das três grandezas a partir das outras duas no mesmo eixo.',
    instructions: 'Escolha o que deseja calcular e informe as outras duas grandezas. Trabalhe com os valores mecânicos do mesmo eixo.',
    fields: [], modes: [
      { key: 'torque', label: 'Calcular torque', fields: [power, rpm] },
      { key: 'power', label: 'Calcular potência', fields: [torque, rpm] },
      { key: 'rpm', label: 'Calcular rotação', fields: [power, torque] },
    ],
    formulas: ['ω = 2πn / 60', 'P = T × ω / 1000', 'T = 1000P / ω', 'n = 60000P / (2πT)', 'P em kW · T em N·m · n em rpm · ω em rad/s'],
    assumptions: 'Regime de rotação positivo. Não calcula torque de partida, aceleração ou curva do motor. Potência elétrica exige conhecer rendimento e outras condições; não é usada diretamente nesta relação.',
    sources: [{ title: 'Oriental Motor — potência, rotação e torque', url: 'https://faq.orientalmotor.com/is-there-a-way-to-calculate-stepper-motor-output' }],
  },
  {
    slug: 'polias-correias', title: 'Polias e comprimento de correia', category: 'Transmissão',
    description: 'Rotação de saída, velocidade linear, abraçamento e comprimento geométrico.',
    instructions: 'Informe os diâmetros primitivos, a distância entre eixos e a rotação da polia motora. O arranjo é aberto, com dois eixos paralelos.',
    fields: [
      { key: 'driver', label: 'Diâmetro primitivo da motora — d₁', unit: 'mm', initial: '100' },
      { key: 'driven', label: 'Diâmetro primitivo da movida — d₂', unit: 'mm', initial: '200' },
      { key: 'center', label: 'Distância entre centros — C', unit: 'mm', initial: '500' }, rpm,
    ],
    formulas: ['n₂ = n₁ × d₁ / d₂; i = d₂ / d₁', 'v = π × (d₁ / 1000) × n₁ / 60', 'Δ = |d₂ − d₁| / 2; α = arcsen(Δ / C)', 'L = 2√(C² − Δ²) + π(d₁ + d₂)/2 + 2Δα', 'Abraçamento menor = 180° − 2α × 180°/π', 'd₁, d₂, C e L em mm · α em radianos'],
    assumptions: 'Geometria ideal, correia aberta sem escorregamento, sem tensor e sem espessura adicional. O comprimento resulta das tangentes e dos arcos; não é automaticamente um comprimento comercial. Não seleciona seção, tensão, quantidade de correias ou capacidade de transmissão.',
    sources: [
      { title: 'Engineering ToolBox — relações de velocidade e comprimento', url: 'https://www.engineeringtoolbox.com/length-belt-fans-motors-d_872.html' },
      { title: 'SKF — ferramenta de projeto de transmissões por correia', url: 'https://beltcalculator.skf.com/' },
    ],
  },
  {
    slug: 'engrenagens', title: 'Engrenagens retas e relação de transmissão', category: 'Transmissão',
    description: 'Dimensões nominais de um par externo, relação e rotação de saída.',
    instructions: 'Informe o módulo comum, o número de dentes de cada engrenagem e a rotação da motora. O cálculo usa perfil padrão de 20°, sem correção.',
    fields: [
      { key: 'module', label: 'Módulo — m', unit: 'mm', initial: '2' },
      { key: 'driverTeeth', label: 'Dentes da motora — z₁', unit: 'dentes', initial: '20' },
      { key: 'drivenTeeth', label: 'Dentes da movida — z₂', unit: 'dentes', initial: '40' }, rpm,
    ],
    formulas: ['d = m × z; dₐ = d + 2m; df = d − 2,5m', 'a = (d₁ + d₂) / 2; p = πm', 'i = z₂ / z₁; |n₂| = n₁ / i', 'd: primitivo · dₐ: externo · df: pé nominal · a: entre centros · p: passo'],
    assumptions: 'Par de engrenagens cilíndricas externas de dentes retos, mesmo módulo, ângulo de pressão de 20° e deslocamento de perfil zero. Adendo m e dedendo 1,25m. Não verifica resistência, desgaste, rebaixo, interferência, tolerâncias ou contato. Não se aplica a engrenagens internas ou helicoidais.',
    sources: [{ title: 'KHK — cálculo de dimensões de engrenagens', url: 'https://khkgears.net/gear-knowledge/gear-technical-reference/calculation-gear-dimensions/' }],
  },
  {
    slug: 'cilindros', title: 'Força de cilindros', category: 'Hidráulica e pneumática',
    description: 'Força ideal no avanço e retorno, com área da haste e contrapressão.',
    instructions: 'Informe os diâmetros do pistão e da haste e as pressões manométricas. Cada resultado representa um sentido de acionamento, alimentando a câmara correspondente.',
    fields: [
      { key: 'bore', label: 'Diâmetro do pistão — D', unit: 'mm', initial: '80' },
      { key: 'rod', label: 'Diâmetro da haste — d', unit: 'mm', initial: '40' },
      { key: 'pressure', label: 'Pressão de alimentação — P', unit: 'bar', initial: '100' },
      { key: 'backPressure', label: 'Contrapressão na saída — Pr', unit: 'bar', initial: '0', hint: 'Pressão manométrica na câmara oposta. Zero corresponde à pressão atmosférica.' },
    ],
    formulas: ['A = πD² / 4; Aₐ = π(D² − d²) / 4', 'Favanço = 0,1 × (P × A − Pr × Aₐ)', 'Fretorno = 0,1 × (P × Aₐ − Pr × A)', 'Áreas em mm² · pressões em bar · forças nas fórmulas em N', 'Resultado exibido em kN: dividir a força em N por 1000'],
    assumptions: 'Cilindro de dupla ação e haste simples; cálculo estático ideal. Desconsidera atrito, perdas de carga adicionais, peso, aceleração e flambagem. As forças reais podem ser menores. Não determina carga admissível, pressão de trabalho permitida ou seleção de cilindro.',
    sources: [
      { title: 'Parker — força, pressão e área de cilindros (PDF)', url: 'https://www.parker.com/parkerimages/cylinder/cat/english/0900g001.pdf' },
      { title: 'Festo — força e atrito em cilindros', url: 'https://www.festo.com/net/supportportal/files/10203/actuators' },
    ],
  },
  {
    slug: 'fresamento', title: 'Rotação e avanço de fresamento', category: 'Usinagem',
    description: 'Relacione velocidade de corte, rpm, avanço por dente e tempo em corte.',
    instructions: 'Use a velocidade de corte ou a rotação conhecida. Informe o diâmetro efetivo e os dados de avanço da sua ferramenta.',
    modes: [
      { key: 'cuttingSpeed', label: 'Conheço a velocidade de corte', fields: [{ key: 'cuttingSpeed', label: 'Velocidade de corte — Vc', unit: 'm/min', initial: '100' }] },
      { key: 'rpm', label: 'Conheço a rotação', fields: [{ ...rpm, label: 'Rotação do eixo — n', initial: '3000' }] },
    ],
    fields: [
      { key: 'diameter', label: 'Diâmetro efetivo de corte — D', unit: 'mm', initial: '10', hint: 'Pode diferir do diâmetro nominal em ferramentas esféricas ou com raio.' },
      { key: 'feedPerTooth', label: 'Avanço por dente — fz', unit: 'mm/dente', initial: '0,05' },
      { key: 'teeth', label: 'Número de dentes efetivos — z', unit: 'dentes', initial: '4' },
      { key: 'length', label: 'Percurso em corte — L', unit: 'mm', initial: '100' },
    ],
    formulas: ['n = 1000Vc / (πD)', 'Vc = πDn / 1000', 'Vf = fz × n × z', 'fn = fz × z; t = 60L / Vf', 'n em rpm · Vc em m/min · Vf em mm/min · t em segundos'],
    assumptions: 'Avanço e velocidade constantes durante o corte. O tempo não inclui aproximações, acelerações, trocas ou paradas. Os exemplos não recomendam parâmetros para um material: use os dados do fabricante da ferramenta e os limites da máquina.',
    sources: [{ title: 'Sandvik Coromant — fórmulas de fresamento', url: 'https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions' }],
  },
];

export function findCalculator(slug: string) { return calculators.find(item => item.slug === slug); }
export function fieldsFor(calculator: Calculator, mode: string) {
  return [...(calculator.modes?.find(item => item.key === mode)?.fields || []), ...calculator.fields];
}
export function calculate(slug: CalculatorSlug, mode: string, input: Inputs) {
  switch (slug) {
    case 'termodinamica': return thermodynamics(mode, input);
    case 'perda-de-carga': return pressureLoss(mode, input);
    case 'potencia-torque': return shaft(mode, input);
    case 'polias-correias': return belt(input);
    case 'engrenagens': return gears(input);
    case 'cilindros': return cylinder(input);
    case 'fresamento': return milling(mode, input);
    default: throw new Error('Calculadora não encontrada.');
  }
}

export const toolCatalog = [
  { slug: 'conversor', title: 'Conversor de unidades', category: 'Utilitários', description: 'Sete grandezas, sem misturar massa e força.' },
  { slug: 'massa', title: 'Massa teórica de perfis', category: 'Utilitários', description: 'Quatro geometrias e densidade personalizável.' },
  ...calculators.map(({ slug, title, category, description }) => ({ slug, title, category, description })),
];
