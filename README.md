# Site pessoal de engenharia

Primeira etapa funcional local: Next.js App Router, TypeScript e Tailwind CSS. O perfil de Matheus Keitaro, a foto e a linha do tempo foram incorporados a partir do PDF do LinkedIn e das imagens fornecidas. A trajetória contém 12 eventos, agrupados por ano de início, com detalhes expansíveis. Demais redes sociais e projetos autorizados continuam pendentes.

## Executar

Requer Node.js >= 20.9 (verificado com Node 22.22.2).

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Para as verificações de confidencialidade, instale também `pdftotext` (pacote `poppler-utils` no Ubuntu/Debian). O scanner falha se não conseguir inspecionar um PDF público.

Abra http://localhost:3000. Nenhum serviço externo é necessário para utilizar o conversor e a calculadora. Sem Supabase configurado, o perfil e a trajetória usam o conteúdo local conferido em `lib/editorial.ts`; projetos e artigos permanecem vazios. Com Supabase configurado, somente seus registros publicados são usados. O seed opcional `supabase/seed.sql` importa o perfil e os eventos sem sobrescrever registros existentes. Sem os serviços de contato, o formulário informa indisponibilidade e permanece desabilitado.

```bash
npm test
npm run build
npm run typecheck
npm run start
```

Execute build e typecheck sequencialmente: o build recria os tipos em `.next`. `npm test` executa matemática, contato e as migrations/políticas em PostgreSQL WASM (PGlite), sem rede nem bancos externos.

Para testar a interface, execute `npm run build` e depois `npm run test:browser`. O servidor de testes usa a porta 3100 para preservar a porta 3000; use `PLAYWRIGHT_PORT` se precisar de outra porta. O Playwright inicia e encerra o servidor de produção. A configuração usa Chrome local se disponível; em outros ambientes, instale Chromium com `npx playwright install chromium` ou defina `PLAYWRIGHT_CHROME_PATH`.

## Repositório de Engenharia

A navegação **Repositório** abre `/repositorio`, com quatro estudos públicos: suspensão pneumática, freios hidráulicos, transmissão planetária e levante/amortecimento da barra. Cada projeto reúne explicação, fórmulas, metodologia, ferramenta e vídeo. Capas carregam na listagem; simuladores e vídeos são carregados sob demanda.

A implementação e a prévia são locais, sem publicação em produção. Consulte [rotas, execução, validação e limitações](docs/repositorio-engenharia.md), [manifesto das mídias](docs/repositorio-midias.json) e [capturas em três larguras](docs/repositorio-capturas/).

## Pronto nesta etapa

- Início responsivo com linguagem visual de desenho técnico; navegação enxuta.
- Trajetória por ano de início com detalhes expansíveis por clique ou teclado, foto e PDF para download; projetos com filtro e páginas individuais, artigos com categorias/tags e fonte original.
- Conteúdo manual via Supabase; estados de carregamento, erro, ausência e 404.
- Conversor de comprimento, área, volume, massa, força, pressão e torque.
- Massa teórica de chapa retangular, barra maciça redonda e tubos redondo/retangular, com dimensões em mm, densidade em kg/m³, fórmulas, limitações e validação geométrica.
- Adaptador Brevo SMTP no servidor com validação, honeypot, origem, limite de corpo e quota atômica persistente por e-mail e global.
- Migration local com RLS, aprovação de divulgação e administradores privados; arquivos SQL não são publicados.
- Metadados SEO, Open Graph textual, sitemap dinâmico e robots. Indexação desabilitada na configuração localhost.
- Foto fornecida pelo titular na página inicial e na trajetória, otimizada por `next/image`, sem alterar identidade.

## Arquitetura

`app/` contém rotas e renderização no servidor; `components/` contém formulários e interações; `lib/engineering.ts` concentra matemática pura; `lib/content.ts` consulta o Supabase com a chave anônima e filtro explícito de publicação; `lib/contact-server.ts` contém SMTP e acesso privilegiado exclusivamente no servidor. As chaves não usam prefixo `NEXT_PUBLIC_`.

Uma tabela editorial `content` atende perfil, marcos, projetos, artigos, materiais e catálogo futuro, que compartilham ciclo de publicação. Tabelas privadas guardam somente administradores e quotas. Mensagens não são armazenadas no banco. A edição rica não existe nesta fase: todo texto editável é validado e escapado pelo React, sem renderizar HTML ou Markdown arbitrário. Links externos aceitam apenas HTTP(S); fotos remotas ficam restritas ao Storage do projeto configurado.

O Modelador não foi reconstruído nem integrado. O painel administrativo com autenticação, materiais para download, vídeos, newsletter, contas de visitantes e pagamentos ficam para etapas posteriores.

## Configurar Supabase

Crie um projeto exclusivo. Revise e aplique `supabase/migrations/202610160001_initial.sql` no SQL Editor desse projeto, ou pelo fluxo de migrations da sua equipe. Nenhuma migration foi aplicada a serviços reais nesta entrega.

Preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `.env.local`. A chave anônima é deliberada para consultas editoriais: a leitura pública respeita RLS. `SUPABASE_SERVICE_ROLE_KEY` é necessária apenas para a quota de contato e nunca deve chegar ao navegador.

Crie o usuário administrador pelo Supabase Auth e atribua seu UUID usando o procedimento privado do operador do banco. Não coloque identificadores ou credenciais reais no repositório.

O aplicativo não fornece endpoint de atribuição de papel. A tabela privada não tem políticas que permitam autoatribuição. RLS permite aos administradores autenticados gerenciar conteúdo; o painel para usar essa permissão será implementado na próxima fase. Por enquanto, a curadoria ocorre pelo painel do Supabase por um operador autorizado.

Veja [modelo de conteúdo](docs/conteudo.md) para campos e publicação. Não inserir segredos ou informações corporativas confidenciais, mesmo como exemplos. Rascunhos devem permanecer no banco protegido, nunca em `public/`.

## Configurar Brevo

Preencha as variáveis do `.env.example` em ambiente seguro. Use login SMTP e **chave SMTP**, não uma chave da API HTTP. O relay padrão é `smtp-relay.brevo.com`, porta 587 com STARTTLS obrigatório; 465 usa TLS direto. `CONTACT_FROM` precisa ser remetente verificado; `CONTACT_TO` é o destinatário fixo. O visitante é usado apenas como Reply-To, sem controlar destinatário, From ou assunto.

Defina `SITE_URL` com a origem exata do formulário e `CONTACT_HASH_SECRET` com pelo menos 32 caracteres aleatórios. A quota permite 3 tentativas por e-mail e 30 globais em uma janela de 10 minutos. Falhas de SMTP também consomem quota. Uma falha do banco bloqueia o envio. Identificadores de e-mail são HMAC; registros com mais de um dia são removidos na próxima tentativa. Para retenção estritamente temporal, configure limpeza agendada no provedor na etapa de operação.

O limite global protege o volume de envio, mas pode ser esgotado por abuso distribuído. Antes de abrir um site de alto tráfego, complementar com limites no proxy/WAF ou desafio antiautomação. Não há garantia de entrega na caixa de entrada: sucesso significa aceitação pelo SMTP.

Autenticação futura do Supabase usa SMTP personalizado configurado **separadamente** no painel Auth. O formulário usa o adaptador Node deste repositório. Newsletter não está implementada e exigirá consentimento próprio.

## Domínio e implantação

Hostinger gerencia DNS; a hospedagem continua **pendente de decisão e autorização**. É necessário runtime Node.js com saída HTTPS para Supabase e SMTP para Brevo. Exportação puramente estática não suporta o formulário. Nenhuma publicação, registro DNS ou conexão com outros projetos foi feita.

Após escolher domínio e hospedagem: configurar as variáveis no servidor, aplicar migration no projeto isolado, definir SITE_URL, testar e-mails reais e só então publicar com autorização. Consultar o painel Brevo para os valores exatos de autenticação (Brevo code, DKIM e DMARC) e o provedor de hospedagem para A/AAAA/CNAME. Inventariar e preservar os registros existentes; não criar um segundo SPF nem substituir MX de outros serviços. Não há valores DNS universais a preencher agora.

## Verificações e limites

Os testes de banco executam a migration de verdade com roles anônima, autenticada e service_role e uma função `auth.uid()` equivalente baseada no JWT de teste. Não substituem uma validação final no projeto Supabase real, com PostgREST, Auth e credenciais próprias. Os testes de SMTP usam dependências controladas; entrega real depende de configuração. Os testes de navegador cobrem desktop e celular, com cobertura adicional de repositório e segurança em tablet; não constituem auditoria completa de acessibilidade. O servidor do Playwright desativa explicitamente Supabase e SMTP para não enviar mensagens nem consultar bancos reais durante os testes.

A próxima etapa é revisar a apresentação e os eventos incorporados, acrescentar demais links sociais e projetos autorizados. Depois, validar conteúdo, configurar os serviços isolados e decidir hospedagem. O painel administrativo fica após a primeira versão pública conforme o briefing.

## Referências oficiais consultadas

- [Next.js: instalação e requisitos](https://nextjs.org/docs/app/getting-started/installation)
- [Supabase: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Brevo: envio SMTP](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP)
- [Brevo: autenticação do domínio](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC)
- [Supabase: SMTP de autenticação](https://supabase.com/docs/guides/auth/auth-smtp)

### Resultado da verificação desta entrega

- `npm test`: três arquivos aprovados, com 14 cenários internos (7 de matemática, 6 de contato e 1 de integração PostgreSQL com múltiplas verificações de RLS/quota).
- `npm run build`: aprovado, com as 14 rotas listadas pelo Next, incluindo APIs e metadados.
- `npm run typecheck`: aprovado após o build.
- `npm run test:browser`: 8 cenários aprovados, divididos entre desktop 1440 px e celular 390 px. Conversões, geometria inválida, densidade personalizada, navegação, ausência de overflow, contato desabilitado, origem rejeitada e HTTP 404 foram verificados.
- Imagens das páginas inicial desktop/mobile inspecionadas visualmente. O servidor temporário dos testes foi encerrado pelo Playwright.
- Auditoria da instalação final: zero vulnerabilidades reportadas pelo npm. A dependência de SMTP foi atualizada para corrigir os alertas encontrados.
- Não verificado externamente: projeto Supabase real, SMTP/deliverabilidade, domínio/DNS, hospedagem, fatos profissionais e autorização dos materiais.

### Atualização de conteúdo — 17/10/2026

PDF do LinkedIn, foto e linha do tempo incorporados. A página `/trajetoria` agrupa 12 marcos em 10 anos de início, com períodos completos e expansão acessível por clique/teclado, inclusive sem JavaScript. O PDF original tem download funcional. As datas, fontes e precisões estão em `docs/conteudo.md`.

Build e TypeScript aprovados. Os 18 cenários de matemática, contato, RLS e cronologia passaram na execução conjunta; o novo cenário de importação editorial passou separadamente em PostgreSQL WASM, verificando idempotência e preservação de rascunhos. Os 12 cenários de navegador passaram em desktop/celular, incluindo carregamento da foto, download do PDF, expansão por teclado e uso sem JavaScript. Capturas desktop/mobile inspecionadas. Nenhuma publicação ou alteração em Supabase/DNS reais foi feita.

### Calculadoras adicionais — 17/10/2026

O catálogo agora oferece sete ferramentas: conversão, massa teórica, potência/torque/rotação, polias/correias, engrenagens retas, força de cilindros e fresamento. As cinco novas páginas têm instruções, unidades, fórmulas, limitações e referências. Há busca por texto e filtros por tema. Todos os cálculos continuam abertos, sem cadastro ou cobrança.

A pesquisa, as fontes e os modelos estão documentados em [calculadoras](docs/calculadoras.md). O núcleo das novas funções está em `lib/calculators/engine.ts`; o catálogo e os modos ficam em `lib/calculators/catalog.ts`. Novos testes podem ser executados com `node --import tsx --test tests/calculators.test.ts`; `npm test` verifica também as funcionalidades anteriores. Para navegador: build primeiro, depois `npm run test:browser`.

### SEO

As páginas têm títulos, descrições, canonical e prévias Open Graph/Twitter específicos. A página inicial inclui dados estruturados WebSite e Person, usando apenas o perfil publicado. O sitemap inclui ferramentas e conteúdo publicado; URLs inexistentes retornam 404.

Antes de publicar, configure `SITE_URL` com a origem pública definitiva (por exemplo, `https://seu-dominio.com`) e gere um novo build. Sem domínio público válido, o site mantém `noindex`, bloqueia rastreamento em robots.txt e não emite canonical ou dados estruturados com URLs locais. Em ambientes de prévia, mantenha `SITE_URL` vazio. Após publicar, cadastre a propriedade no Google Search Console e envie `/sitemap.xml`. Indexação e posição nos resultados dependem do buscador; não são garantidas pelo código.

Referências: [Google — títulos](https://developers.google.com/search/docs/appearance/title-link) e [SEO para JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

### Marca e contato

Edite `lib/site.ts` para configurar a identidade visual e os canais públicos:

- `brand.name` e `brand.tagline`: nome e assinatura da marca.
- `brand.logoWithName`: caminho do logo completo, exibido no cabeçalho e rodapé.
- `brand.logoSymbol`: símbolo isolado, usado como favicon e ao lado do nome quando não há logo completo.
- `contact.phone` e `phoneLabel`: número internacional e texto de exibição.
- `contact.whatsapp` e `whatsappMessage`: número com DDI/DDD e mensagem inicial.
- `contact.email`, `location` e `linkedin`: canais públicos de contato.

Coloque os logos em `public/images/` e informe caminhos como `/images/marca-com-nome.svg` e `/images/marca-simbolo.png`. Use versões legíveis em fundos claros e escuros. As imagens mantêm suas proporções. Enquanto os caminhos estiverem vazios, o site conserva a marca em texto; contatos vazios não são exibidos. Gere novo build após alterar a configuração. O e-mail público é independente de `CONTACT_TO` e das credenciais SMTP.


## Publicação segura no GitHub

Arquivos SQL, seeds, dumps e bancos locais não são versionados. Os caminhos em `supabase/` descritos acima referem-se exclusivamente à instalação local do operador. Para configurar o banco em outro ambiente, obtenha os arquivos por um canal privado. O site funciona com conteúdo local e contato desabilitado sem essas configurações.

`npm test` executa os testes do código público. Os dois testes que dependem de SQL são explicitamente ignorados quando esses arquivos privados não existem; com os arquivos locais presentes, executam normalmente. Não representam validação do banco de produção.

Use `.env.example` apenas como modelo. Valores reais ficam em `.env.local` ou no gerenciador de segredos da hospedagem. Não envie diretórios de credenciais, arquivos de chave, registros de execução ou backups. Tudo que estiver em `public/` poderá ser acessado por visitantes. O PDF público do perfil teve seu contato pessoal removido; a cópia original é mantida somente no armazenamento local privado.

Antes de cada envio, prepare o commit com `git add` e execute `npm run check:publication`. Essa verificação examina o índice Git e bloqueia SQLs, arquivos privados e padrões comuns de credenciais; não substitui revisão manual de imagens, vídeos, PDFs e conteúdo.

### Validação contínua — 16/12/2026

```bash
# Verificação completa: confidencialidade, dependências, testes, build e navegador
npm run verify

# Verificações individuais
npm run check:security    # arquivos locais, public/ inclusive ignorados e histórico Git
npm run check:publication # conteúdo exato preparado no índice para o próximo commit
npm run check:build       # arquivos locais e bundle público após o build
```

O workflow `.github/workflows/quality.yml` repete a validação em pushes e pull requests, usando `npm ci --ignore-scripts`, versões do lockfile, ações fixadas por SHA e permissão somente de leitura. O build é executado uma vez e reutilizado nos testes. Há testes de limite/tempo de leitura HTTP, origem, URLs, CSP, isolamento dos simuladores, scanner de segredos, carregamento sob demanda e limites de tamanho das mídias, além da matemática e regressão existentes. O Dependabot verifica dependências e ações semanalmente.

Esse workflow valida a versão; não publica o site. Uma futura automação de deploy deve depender do sucesso do job **Validar versão**. A proteção de branches e a infraestrutura de produção não foram alteradas. Consulte o [relatório de segurança e limites da revisão](docs/seguranca-2026-12-16.md).

Validação local desta revisão: 68 testes unitários/de integração e 91 cenários de navegador aprovados, além de build, TypeScript e inspeção do bundle. Auditoria npm sem vulnerabilidades conhecidas após atualizar `semver` para 7.8.6.
