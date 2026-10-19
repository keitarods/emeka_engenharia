import type { Content } from './content';

// Conteúdo fornecido pelo titular: Profile-1.pdf e linha do tempo anexada.
// Fallback apenas quando o Supabase não está configurado. Ver docs/conteudo.md.
const base = {
  summary: '', body: '', category: '', tags: [], date_label: null,
  published_at: '2026-10-17T00:00:00-03:00', source_url: null,
  source_date: null, image_url: null, metadata: {}, status: 'published',
} satisfies Omit<Content, 'id' | 'kind' | 'slug' | 'title'>;

export const localProfile: Content = {
  ...base,
  id: 'perfil-matheus-keitaro', kind: 'profile', slug: 'matheus-keitaro',
  title: 'Matheus Keitaro',
  summary: 'Sou engenheiro mecânico e conecto desenvolvimento de produtos, máquinas e tecnologia. Da fabricação à robótica agrícola, transformo problemas reais em soluções de engenharia.',
  body: 'Minha trajetória começou no chão de fábrica, entre tornos, fresadoras e as rotinas de produção. A formação no SENAI e a experiência como aprendiz me aproximaram dos processos de fabricação antes mesmo da graduação em Engenharia Mecânica.\n\nNa Zanardo, passei do estágio ao projeto de válvulas industriais, aprofundando a modelagem, o detalhamento e as análises de engenharia. A chegada à Solinftec ampliou esse caminho para soluções digitais, integração de sistemas, análise de dados e liderança técnica. Hoje, essa experiência converge no desenvolvimento de sistemas mecânicos para robótica agrícola, em colaboração com elétrica, eletrônica e software.\n\nO MBA em Data Science & Analytics acrescentou ferramentas para investigar problemas e apoiar decisões com dados. Em paralelo, como cofundador da EK Steel, aplico engenharia de produto, fabricação e desenvolvimento de software a soluções em chapa e perfis metálicos. Este site é meu espaço pessoal para compartilhar essa trajetória e ferramentas de engenharia; a EK Steel é uma empresa distinta.',
  image_url: '/images/matheus-keitaro.png',
};

type Milestone = { slug: string; start: string; period: string; title: string; category: string; body: string; tags: string[] };
const milestones: Milestone[] = [
  {
    slug: 'senai-primeiro-emprego', start: '2012', period: 'SENAI: 2012–2013 · IMF: ago. 2012–dez. 2013',
    title: 'SENAI e primeiro emprego', category: 'Formação & prática',
    body: 'Comecei minha formação em usinagem mecânica no SENAI São Paulo, entre 2012 e 2013. Em agosto de 2012, iniciei também meu primeiro emprego como aprendiz na IMF — Indústria Metalúrgica Fabrão, em Araçatuba.\n\nAté dezembro de 2013, trabalhei com usinagem em torno e fresadora convencionais e apoiei o almoxarifado, os inventários e a organização de materiais. Esse contato com diferentes setores da fábrica foi a base prática da minha trajetória na engenharia.',
    tags: ['Usinagem', 'Processos de fabricação'],
  },
  {
    slug: 'engenharia-mecanica-unitoledo', start: '2014', period: '2014–2018',
    title: 'Engenharia Mecânica na UniToledo', category: 'Formação',
    body: 'Em 2014, iniciei a graduação em Engenharia Mecânica no Centro Universitário Toledo, concluída em 2018. Foi o início da minha formação superior em engenharia, complementando a experiência prática adquirida na indústria.\n\nDurante a graduação, comecei a atuar na engenharia de válvulas industriais, aproximando os estudos das demandas reais de projeto e fabricação.',
    tags: ['Engenharia mecânica'],
  },
  {
    slug: 'estagio-zanardo', start: '2016-02', period: 'fev. 2016–ago. 2017',
    title: 'Entrada na Zanardo Válvulas Industriais', category: 'Experiência',
    body: 'Entrei na Zanardo como estagiário de engenharia em fevereiro de 2016. Apoiei o desenvolvimento e a documentação técnica de válvulas industriais, com modelos 3D, desenhos 2D e planilhas de apoio aos projetos.\n\nTambém participei da elaboração de listas de materiais e da organização das informações para fichas técnicas. Essa experiência marcou a passagem da formação acadêmica para o dia a dia de um departamento de engenharia.',
    tags: ['Modelagem 3D', 'Desenho técnico', 'Documentação'],
  },
  {
    slug: 'projetista-zanardo', start: '2017-08', period: 'ago. 2017–jan. 2019',
    title: 'Projetista Mecânico na Zanardo', category: 'Experiência',
    body: 'Fui efetivado como projetista mecânico em agosto de 2017. Passei a desenvolver componentes e conjuntos de válvulas industriais, com modelagem 3D e detalhamento 2D para fabricação.\n\nA atuação incluiu análises estruturais por elementos finitos, planilhas de cálculo e manutenção de listas de materiais e fichas técnicas, conectando o projeto à documentação necessária para produzir.',
    tags: ['Projeto mecânico', 'FEA', 'Listas de materiais'],
  },
  {
    slug: 'engenheiro-zanardo', start: '2019-01', period: 'jan. 2019–set. 2019',
    title: 'Engenheiro Mecânico na Zanardo', category: 'Experiência',
    body: 'Após a graduação, assumi o cargo de engenheiro mecânico em janeiro de 2019. Atuei no projeto e desenvolvimento de válvulas industriais e na engenharia de aplicação, com cálculos, modelagem, detalhamento e simulações CFD e FEA.\n\nTambém participei da organização de atividades de engenharia e da documentação dos produtos. Meu ciclo na Zanardo, iniciado em 2016, se encerrou em setembro de 2019.',
    tags: ['Desenvolvimento de produtos', 'CFD', 'FEA'],
  },
  {
    slug: 'entrada-solinftec', start: '2019-09', period: 'set. 2019–fev. 2022',
    title: 'Solinftec: engenharia e tecnologia no campo', category: 'Experiência',
    body: 'Em setembro de 2019, entrei na Solinftec como Desenvolvedor de Soluções Jr. A mudança abriu espaço para aprender mais sobre tecnologia aplicada às operações agrícolas.\n\nTrabalhei na validação de soluções, em testes de bancada e campo, análise de dados e elaboração de dashboards. A rotina envolvia contato com equipes de Web, Mobile, Hardware, Firmware e Infraestrutura, além de desenhos e protótipos por impressão 3D.',
    tags: ['Validação', 'Análise de dados', 'Integração de sistemas'],
  },
  {
    slug: 'data-science-academy', start: '2020', period: '2020–2021',
    title: 'Aprofundamento em Data Science', category: 'Formação',
    body: 'Entre 2020 e 2021, estudei Data Science na Data Science Academy. Esse percurso ampliou minha base em dados e tecnologia da informação durante o desenvolvimento da minha carreira na Solinftec.',
    tags: ['Data Science'],
  },
  {
    slug: 'desenvolvedor-pl-solinftec', start: '2022-03', period: 'mar. 2022–fev. 2023',
    title: 'Desenvolvedor de Soluções PL', category: 'Experiência',
    body: 'Em março de 2022, passei a atuar como Desenvolvedor de Soluções PL na Solinftec. Participei do desenvolvimento e da validação de soluções digitais para operações agrícolas, conectando requisitos de negócio, sistemas e dispositivos de campo.\n\nAlém dos testes e da análise de indicadores, desenvolvi scripts em Python para automação de tarefas e acompanhei demandas entre diferentes equipes técnicas.',
    tags: ['Python', 'Soluções digitais', 'Testes de campo'],
  },
  {
    slug: 'mba-data-science', start: '2022-05', period: 'mai. 2022–fev. 2024',
    title: 'MBA em Data Science & Analytics', category: 'Formação',
    body: 'Iniciei o MBA em Data Science & Analytics na USP/Esalq em maio de 2022 e concluí em fevereiro de 2024. A escolha acompanhou os projetos e as demandas de análise de dados que faziam parte da minha atuação.\n\nEssa formação ampliou minha base para investigar problemas, desenvolver soluções de software e apoiar decisões de engenharia com dados.',
    tags: ['Data Science', 'Analytics', 'USP/Esalq'],
  },
  {
    slug: 'tech-lead-solinftec', start: '2023-03', period: 'mar. 2023–out. 2024',
    title: 'Tech Lead — Desenvolvimento de Soluções', category: 'Liderança técnica',
    body: 'Em março de 2023, assumi a liderança técnica no desenvolvimento de soluções na Solinftec. Atuei na definição de escopo, no alinhamento entre áreas técnicas e de negócio e na priorização das atividades.\n\nA experiência reuniu integração de informações de campo com sistemas de gestão, acompanhamento de entregas e análise de dados para identificar desvios e orientar melhorias.',
    tags: ['Liderança técnica', 'Integração', 'Planejamento'],
  },
  {
    slug: 'robotica-engenharia', start: '2024-10', period: 'out. 2024–atual',
    title: 'Robótica e Engenharia', category: 'Pesquisa & desenvolvimento',
    body: 'Desde outubro de 2024, atuo como Desenvolvedor de Soluções Robóticas Sr. na Solinftec. O foco está no desenvolvimento de sistemas mecânicos para plataformas robóticas agrícolas e na integração com elétrica, eletrônica e software.\n\nMinha atuação envolve estruturas, transmissões, hidráulica e pneumática, do projeto e das análises ao acompanhamento da fabricação e dos testes em campo. Também desenvolvo ferramentas de software e utilizo dados para apoiar decisões de engenharia.',
    tags: ['Robótica agrícola', 'Sistemas mecânicos', 'P&D'],
  },
  {
    slug: 'cofundador-eksteel', start: '2026-04', period: 'abr. 2026–atual',
    title: 'Cofundador da EK Steel', category: 'Empreendedorismo',
    body: 'Em abril de 2026, iniciei minha atuação como cofundador da EK Steel, na engenharia de produto e em soluções mecânicas em chapa e perfis metálicos. Trabalho na concepção, no dimensionamento, no desenho técnico e na definição dos processos de fabricação.\n\nMinha participação também abrange custos, precificação e ferramentas internas de software. Essa experiência faz parte da minha trajetória pessoal; a EK Steel mantém sua identidade e atuação empresarial próprias.',
    tags: ['Engenharia de produto', 'Fabricação', 'Software aplicado'],
  },
];

export const localTimeline: Content[] = milestones.map(event => ({
  ...base, id: event.slug, kind: 'timeline', slug: event.slug,
  title: event.title, body: event.body, category: event.category,
  tags: event.tags, date_label: event.period,
  metadata: { start_date: event.start },
}));

export function localEditorial(kind: Content['kind']): Content[] {
  if (kind === 'profile') return [localProfile];
  if (kind === 'timeline') return localTimeline;
  return [];
}
