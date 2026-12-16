# Repositório de Engenharia — prévia local

Implementação no site Next.js existente. Nenhuma publicação, mudança de domínio, credencial ou integração externa foi executada.

## Executar

```bash
npm run build
npm run start -- --hostname 127.0.0.1 --port 3100
```

Abra `http://127.0.0.1:3100/repositorio`. Para desenvolvimento, use `npm run dev` e `/repositorio` na porta informada pelo Next.js.

| Projeto | Rota |
| --- | --- |
| Suspensão pneumática | `/repositorio/suspensao-pneumatica` |
| Freios hidráulicos | `/repositorio/freios-hidraulicos` |
| Transmissão planetária | `/repositorio/transmissao-planetaria` |
| Levante e amortecimento | `/repositorio/levante-amortecimento` |

As abas usam `?aba=explicacao`, `formulas`, `metodologia`, `ferramenta` ou `video`. Há navegação pelo histórico, links compartilháveis, apresentação por teclado, impressão e filtros por área.

## Organização

- `lib/repositorio/content.ts`: conteúdo técnico reutilizável dos quatro projetos, premissas, componentes, equações, exemplos, metodologia, limites e capítulos.
- `app/repositorio/`: listagem e páginas estáticas dos projetos; transcrições extraídas dos VTT no servidor.
- `components/repositorio/`: filtros, abas, apresentação, impressão e montagem sob demanda de player/iframe.
- `public/repositorio/v1/`: quatro conjuntos MP4/WebP/VTT, suspensão V6 e simuladores locais.
- `public/repositorio/v1/modelos/`: núcleos fornecidos de freio, levante, vazões e previsão; nova cinemática planetária.
- `scripts/repositorio/`: geração determinística do vídeo, inspeção local e verificação das mídias.
- `tests/repositorio.test.ts` e `tests/browser/repositorio.spec.ts`: cálculo, comportamento, integração, rede, teclado e responsividade.
- `app/layout.tsx`, `app/sitemap.ts`, `app/globals.css`, `next.config.ts`: navegação, SEO, estilo e cabeçalhos de segurança.

Não houve novas dependências de execução. Os módulos de levante `engine.js`, `flow.js` e `timing.js` mantêm a lógica entregue. `freios.js` recebeu apenas uma exportação para navegador; a interface declara a extensão opcional de fuga ao tanque. A suspensão conserva veículo, foles, controles, medições, CSV e calculadora da bieleta; a comunicação da calculadora usa `postMessage` em lugar de acesso direto entre documentos.

## Desempenho e isolamento

A listagem usa apenas capas WebP locais com proporção reservada e `loading="lazy"`. Links dos cards desativam prefetch. Nenhum MP4, HTML de simulador ou núcleo numérico é solicitado na listagem.

O iframe é criado apenas no primeiro acesso à ferramenta e permanece montado entre abas. A execução pausa ao ocultá-lo ou ao ocultar o documento. O sandbox permite somente scripts e downloads, sem acesso de mesma origem. Parâmetros são aplicados localmente, sem submissão de formulário. A bieleta incorporada troca somente os campos de geometria permitidos com seu pai.

O player só existe na aba de vídeo, com `controls`, `playsInline`, `preload="none"`, capa e sem autoplay. A faixa de legendas opcional inicia desligada. Trocar de aba remove o player e interrompe a reprodução. Capítulos também funcionam antes de iniciar a reprodução. Os arquivos têm MIME correto, suporte a HTTP Range e índice MP4 antes dos dados (`faststart`).

O diretório `v1` usa cache público de uma hora com revalidação. Ao fazer uma revisão incompatível de mídia, crie outra versão do diretório e atualize `mediaRoot`. Não há service worker novo, pré-cache de vídeo nem Base64 de vídeo. A V6 conserva apenas seu HTML incorporado de bieleta em Base64, fora do bundle principal.

`X-Frame-Options: DENY` permanece nas demais rotas. Os recursos locais do repositório recebem uma política CSP própria, incluindo `frame-ancestors 'self'`, `connect-src 'none'`, `form-action 'none'` e sandbox HTTP, que também isola o simulador quando aberto diretamente. O aplicativo recebe outra CSP, que bloqueia enquadramento externo, objetos e alterações de base. Scripts inline são necessários à V6 e à hidratação estática do Next.js; `unsafe-eval` não é permitido em produção. Esse limite da CSP está registrado no [relatório de segurança](seguranca-2026-12-16.md).

## Mídias

Os três vídeos fornecidos não foram recodificados. A identidade binária com o ZIP foi conferida por SHA-256. Capas e VTT também são os fornecidos.

O vídeo novo `Levante_Amortecimento.mp4` tem **32 s, 1280 × 720, 24 fps, H.264/yuv420p, sem áudio**, cerca de **1,84 MB**, WebP e VTT próprios. A captura usa exatamente o motor e os estados da reprodução guiada da ferramenta: equilíbrio, subir em 3 s, sustentar em 12 s, pulso em 16 s, descer em 22 s e sustentar em 29 s. Circuito, cilindros, pressões e volumes usam o mesmo estado numérico. A representação é uma animação técnica em corte, com a paleta azul-petróleo, verde e âmbar da referência, marca Emeka e explicações inferiores.

Para reproduzir a geração, mantenha a prévia local na porta 3100 e execute:

```bash
node scripts/repositorio/generate-video.cjs
python scripts/repositorio/verify-media.py
```

A geração requer Chrome/Chromium, Playwright já instalado no projeto e FFmpeg com libx264 e libwebp. O script aceita `PLAYWRIGHT_CHROME_PATH`, `FFMPEG` e `REPOSITORY_BASE_URL`. Como alternativa ao FFmpeg no PATH, detecta o binário do pacote Python `imageio_ffmpeg`, disponível neste ambiente. A geração é local; não usa serviço de vídeo externo. O manifesto está em `repositorio-midias.json`.

## Validação

O teste original `node referencias/teste.cjs` foi executado no pacote extraído antes das adaptações e passou. As verificações correspondentes foram replicadas na suíte do projeto.

```bash
npm test
npm run build
npm run typecheck
# Com a prévia já executando em 3100:
npx playwright test --config playwright.repository.config.ts
# Suíte geral, iniciando um servidor local separado:
PLAYWRIGHT_PORT=3101 npm run test:browser
```

O projeto não possui script de lint. Foram usados TypeScript, verificação sintática dos scripts locais, testes numéricos, build e testes de navegador; não se declara execução de lint inexistente.

Resultado das execuções nesta entrega:

- `npm test`: 9 arquivos de teste aprovados; o arquivo novo contém 11 casos numéricos, também executados individualmente com 11/11 aprovados.
- `npm run typecheck` e `npm run build`: aprovados.
- Regressão das funcionalidades existentes: 40/40 cenários de navegador aprovados, desktop e mobile.
- Repositório: 36 cenários distintos aprovados a 390, 768 e 1440 px, considerando as correções e repetições direcionadas. O teste de pausa após CSV usa foco e ativação por teclado, evitando um clique sintético durante rolagem entre documentos. A navegação por clique nas cinco abas também passou nas três larguras.
- Após os ajustes visuais finais, os 15 cenários de catálogo/abas/vídeo/impressão passaram novamente. Os 3 cenários de transmissão também passaram após adicionar o teste de continuidade angular na reversão.
- MIME, respostas 206/HTTP Range, busca por capítulos, ausência de pré-carga de MP4/simuladores, download CSV, parâmetros inválidos, sincronização da bieleta, apresentação e impressão foram testados.

Resultados numéricos conferidos:

- Coroa móvel: 174 rpm → primeiro porta-satélites 36 rpm → coroa −10 rpm; relação em módulo 17,4:1; 1 kW de entrada e eficiência global 90% resultam em 0,90 kW de saída.
- Coroas fixas: 60 → 15 → 3,75 rpm; satélites −30 e −7,5 rpm; relação 16:1 e uma volta da saída em 16 s.
- Freios: quatro liberados em operação normal, corte a 22 bar, 47,7 mL no circuito, retorno de óleo ao estacionar e intertravamento com qualquer um dos quatro ramais isolado. Alívio somente no ensaio separado com bomba ativa.
- Levante: avanço, sustentação, conservação de óleo, influência da pré-carga e sinais das vazões. Para o avanço de 0 a 380 mm com os defaults: ideal 23,1059 s e previsão dinâmica 22,8314 s. A diferença resulta do balanço dinâmico, inclusive do óleo previamente armazenado nos acumuladores; o tempo ideal não é limite inferior universal.
- Suspensão: diâmetro efetivo automático 165 mm, tanque 30 L, recuperação de altura após carga equivalente +20%, fuga e geometria 160/200 mm. Preset do vídeo independente, com tanque em 6,4 bar após equilíbrio.

As capturas desktop e mobile ficam em `repositorio-capturas/`. O quadro de 17 s do vídeo permite conferir legibilidade, corte e sincronização.

## Limites explícitos

Os quatro projetos são estudos didáticos de pré-dimensionamento. Não representam medições de campo, certificação, resistência validada ou produtos comerciais. A suspensão é quase estática e não prevê tombamento. O freio modela liberação e intertravamento, sem distância de parada ou capacidade de frenagem. A planetária usa dentes simplificados e checagens geométricas básicas, sem resistência ou vida. O levante usa um modelo concentrado com cilindros sincronizados idealmente e interrompe a integração ao ultrapassar seus limites físicos.

A revisão de navegador foi feita com Chrome local em 390, 768 e 1440 px. Não foi realizada certificação de acessibilidade com leitor de tela nem ensaio em dispositivos físicos ou outros motores de navegador. Desenhos ampliados podem ter rolagem local; a página não deve rolar horizontalmente.
