# Pesquisa e implementação de calculadoras

## Seleção

Foram consultados sites de ferramentas e referências de fabricantes em 17/10/2026. A seleção considera cálculos presentes nesses recursos e a afinidade com engenharia mecânica, máquinas e fabricação. Não é um ranking de tráfego ou popularidade: não foram obtidas métricas públicas de uso.

| Referência consultada | Aplicação implementada |
| --- | --- |
| [SKF Belt Calculator](https://beltcalculator.skf.com/) e [Engineering ToolBox — correias](https://www.engineeringtoolbox.com/length-belt-fans-motors-d_872.html) | Polias: relação, velocidade, abraçamento e comprimento geométrico |
| [KHK — dimensões de engrenagens](https://khkgears.net/gear-knowledge/gear-technical-reference/calculation-gear-dimensions/) | Par de engrenagens retas externas de módulo comum, sem correção de perfil |
| [Oriental Motor — potência no eixo](https://faq.orientalmotor.com/is-there-a-way-to-calculate-stepper-motor-output) | Resolver potência, torque ou rotação conhecendo as outras grandezas |
| [Parker — força de cilindros (PDF)](https://www.parker.com/parkerimages/cylinder/cat/english/0900g001.pdf), [Festo — força de cilindros](https://www.festo.com/net/supportportal/files/10203/actuators) e [AHP Merkle — calculadora de cilindros](https://www.ahp.de/en/services/find-and-customize-products/cylinder-calculator/force-/-pressure-/-piston-calculation/) | Força ideal no avanço e retorno com contrapressão |
| [Sandvik Coromant — fórmulas de fresamento](https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions) e [apresentação da calculadora](https://videos.sandvik.coromant.com/calculate-cutting-parameters-with) | Relações entre Vc, rpm, avanço e tempo em corte |

As fórmulas foram implementadas em código próprio; interfaces, textos, tabelas de materiais e código dos fornecedores não foram reproduzidos. Não há vínculo comercial ou integração com os serviços citados. A SKF serve como referência de aplicação; esta versão não reproduz sua seleção de correias ou capacidade de transmissão.

## Modelos utilizados

- **Potência/torque:** P = Tω, com potência mecânica em kW, torque em N·m e ω = 2πn/60. Não utiliza consumo elétrico como potência mecânica nem calcula partida/aceleração.
- **Correia aberta:** a velocidade periférica é igual nas duas polias, sem escorregamento. Para o comprimento, implementou-se a soma geométrica exata das duas tangentes externas e dos arcos, em vez da aproximação de centros afastados: Δ = |d₂ − d₁|/2; α = arcsen(Δ/C); L = 2√(C² − Δ²) + π(d₁+d₂)/2 + 2Δα. O desenvolvimento geométrico é próprio; a referência Engineering ToolBox contextualiza as relações de transmissão. Diâmetros são primitivos e C deve superar a soma dos raios. Não há seleção de comprimento comercial, seção ou tensão.
- **Engrenagens:** perfil externo padrão de 20°, sem deslocamento, adendo m e dedendo 1,25m. Apenas dimensões nominais e cinemática. Dentes inteiros a partir de 3; abaixo de 18 é exibido aviso sobre possibilidade de rebaixo/interferência, sem afirmar que valores maiores estão validados para fabricação.
- **Cilindros:** balanço estático de pressão × área nos dois lados do pistão. Alimentação P e contrapressão Pr são manométricas. Cada saída corresponde a uma direção de acionamento distinta; o cálculo não afirma que ambas as forças ocorrem simultaneamente. Atrito não é estimado arbitrariamente. Resultado negativo permanece visível com explicação.
- **Fresamento:** diâmetro efetivo, dentes efetivos e avanço por dente informados pelo visitante. Tempo em corte considera avanço constante, excluindo aproximação e demais tempos de ciclo. Os valores iniciais são exemplos, não recomendações de parâmetros por material.

As páginas exibem fórmulas, unidades, hipóteses e links de referência. A apresentação usa até sete algarismos significativos, sem arredondar etapas intermediárias. Todas as entradas devem ser finitas. Vírgula ou ponto decimal são aceitos, sem agrupamento de milhares; campos vazios não são convertidos implicitamente em zero.

## Organização

- `lib/calculators/engine.ts`: funções matemáticas puras e validação.
- `lib/calculators/catalog.ts`: catálogo, campos, modos, fórmulas, descrições e referências.
- `components/calculator.tsx`: formulário acessível, resultados imediatos, estado inválido e restauração do exemplo.
- `components/tool-catalog.tsx`: busca sem distinção de acento e filtros por tema.
- `app/ferramentas/[slug]/page.tsx`: páginas e metadados gerados para as sete calculadoras parametrizadas.
- `tests/calculators.test.ts`: referências, inversão de fórmulas, simetria, geometrias inválidas, não finitos e transbordamento.
- `tests/browser/calculators.spec.ts`: exemplos, vazio/recuperação, modos, vírgula decimal, filtros e responsividade.

Os dois utilitários existentes continuam disponíveis em suas rotas. O catálogo agora reúne nove ferramentas e alimenta o sitemap. A publicação continua dependendo de autorização.

## Acesso e evolução comercial

Todas as ferramentas permanecem abertas, sem login, assinaturas ou cobrança. Nenhum mecanismo de monetização foi criado. A futura decisão comercial poderá considerar uso real, relatórios, persistência e funcionalidades adicionais; ela não foi antecipada nesta etapa.

## Verificação desta entrega

- `npm test`: seis arquivos aprovados, abrangendo 29 cenários internos. Os dez novos cenários incluem referências numéricas, modos inversos, entradas inválidas e resultados não finitos.
- `npm run build` e `npm run typecheck`: aprovados.
- `npm run test:browser`: 26 testes aprovados em desktop e celular, incluindo regressão das ferramentas anteriores, perfil e linha do tempo. Capturas da nova calculadora de polias foram inspecionadas nos dois tamanhos.
- O servidor temporário dos testes utiliza a porta 3100 (configurável via `PLAYWRIGHT_PORT`); o servidor existente na porta 3000 foi preservado.
- Não houve cobrança, nova dependência, publicação ou modificação em serviços externos.


## Termodinâmica e perda de carga — 22/11/2026

Duas rotas independentes: `/ferramentas/termodinamica` e `/ferramentas/perda-de-carga`, incluídas no catálogo, busca, filtros e sitemap. Não exigem serviços externos ou novas dependências.

- `lib/calculators/thermal-fluid.ts`: modelos matemáticos puros.
- `lib/calculators/thermal-fluid-catalog.ts`: campos, exemplos, fórmulas, hipóteses e fontes.
- `tests/thermal-fluid.test.ts`: referências numéricas, conservação de energia, equação de estado, limite politrópico n → 1, resíduo de Colebrook, Hagen–Poiseuille, transição e vazão zero.
- `tests/browser/thermal-fluid.spec.ts`: onze modos térmicos, dois hidráulicos, recuperação de erros, catálogo, contato e responsividade.

Termodinâmica: quatro inversões da equação de gás ideal; calor sensível/potência média; processos de sistema fechado isotérmico, isobárico, isocórico, isentrópico e politrópico; rendimento/COP de Carnot. Temperaturas em °C são convertidas a K, pressões são absolutas. R e cp são específicos por massa. cp > R garante cv positivo. O limite n = 1 usa logaritmo; `expm1` evita cancelamento próximo desse limite. Não há tabelas de vapor/refrigerantes, mudança de fase nem modelos de gás real.

Perda de carga: tubo circular cheio, incompressível e newtoniano. Darcy–Weisbach e soma K, entrada por vazão ou velocidade. Usa f = 64/Re abaixo de 2000, Colebrook resolvida por bisseção a partir de 4000 e interpolação linear entre os limites na transição, acompanhada de aviso. Esta interpolação é uma escolha explícita de estimativa, não reprodução do algoritmo do EPANET. Sem escoamento, f é exibido como zero por convenção. Rugosidade relativa limitada a 0,05. Elevação é separada da perda por atrito; potência supõe pressões e velocidades iguais nos extremos e rendimento global informado. Não seleciona bomba nem resolve redes, cavitação ou transitórios.

Referências: [OpenStax — processos](https://openstax.org/books/university-physics-volume-2/pages/3-4-thermodynamic-processes), [NASA — relações isentrópicas](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/isentrophic-compression/), [OpenStax — Carnot](https://openstax.org/books/university-physics-volume-2/pages/4-5-the-carnot-cycle), [EPA — EPANET](https://www.epa.gov/water-research/epanet) e [EPA — hidráulica SWMM](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100S9AS.TXT).

Validação desta atualização: `npm test` passou nos oito arquivos; build e TypeScript passaram. Os 14 cenários de regressão das calculadoras anteriores e seis cenários das novas ferramentas passaram em desktop/celular. Os seletores dos novos testes foram delimitados ao painel de resultados para não confundir o anunciador de navegação do Next com erros de cálculo. Capturas de termodinâmica em desktop e perda de carga em celular foram inspecionadas. O alerta de segurança do build foi tratado na preparação da publicação em 23/11/2026: Next.js atualizado para 16.4.6 e Nodemailer para 10.6.1. A auditoria após a atualização não reportou vulnerabilidades.
