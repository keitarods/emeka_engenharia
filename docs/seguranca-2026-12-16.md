# Revisão de segurança — 16/12/2026

Escopo: código do site existente e do Repositório de Engenharia, arquivos públicos, documentos, metadados, dependências, histórico Git e respostas HTTP da compilação local de produção. Nenhuma publicação em produção, alteração de DNS, migration remota ou envio real de e-mail foi executado.

## Achados e correções

| Item | Resultado |
| --- | --- |
| Dependência `semver` | O lockfile continha 7.8.5, afetada pelo aviso moderado de ReDoS GHSA-rfgr-cjwv-66j6. Atualizada para 7.8.6, sem atualização forçada de versões principais. Não foi demonstrada exploração por uma rota do site. |
| Leitura da API de contato | Mantido o limite de 24.000 bytes do stream real; acrescentadas validação de Content-Length, decodificação UTF-8 estrita, prazo de leitura de 5 segundos e cancelamento sem espera indefinida. O timeout limita conexões que enviam o corpo lentamente. |
| Origem/configuração | Origem inválida, esquema inadequado ou URL com credenciais bloqueiam o contato; a configuração malformada não gera stack pública. Respostas não são armazenadas em cache. |
| URLs editoriais | Apenas HTTP(S), sem credenciais embutidas; imagens remotas limitadas ao Storage público do host configurado, com rejeição de escapes de caminho. |
| Políticas do navegador | CSP do aplicativo restringe origem de recursos, enquadramento, base, objetos e formulários. Nos simuladores, sandbox também no cabeçalho HTTP, sem mesma origem, formulários, popups ou navegação superior; conexões externas bloqueadas. |
| Verificação antes do Git | Scanner cobre arquivos novos, índice, histórico e `public/` inclusive arquivos ignorados. Não pula conteúdo por parecer binário e verifica HTML Base64 incorporado. Saída contém apenas caminho e categoria, sem valores suspeitos. |
| PDF e imagens | Extração local do PDF público não encontrou e-mail, telefone ou CPF nos padrões inspecionados. Imagens públicas sem EXIF/XMP/IPTC; o original privado do PDF e os SQLs continuam excluídos. |
| Metadados dos vídeos | Os oito MP4 públicos foram inspecionados localmente com FFmpeg, sem modificação. Apenas campos técnicos de formato/encoder/handler; nenhum campo de autor, localização, GPS, título ou comentário foi encontrado. |
| Build público | Verificação de credenciais, vídeos Base64 e source maps no JavaScript servido; source maps de navegador explicitamente desativados. |
| Automação | GitHub Actions valida pushes e PRs; Dependabot acompanha dependências. Nenhum passo de deploy foi adicionado. |

O [aviso do semver](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) descreve a vulnerabilidade e a versão corrigida. A [documentação do Next.js sobre CSP](https://nextjs.org/docs/app/guides/content-security-policy) explica o impacto de nonces por requisição na renderização estática. As ações seguem as recomendações de [permissões mínimas e versões imutáveis do GitHub](https://docs.github.com/en/actions/reference/security/secure-use).

## Confidencialidade

Nome, foto, trajetória profissional e LinkedIn já integravam o conteúdo público autorizado; não foram tratados como credenciais. Chaves de Supabase/SMTP, destinatários privados, SQLs, arquivos de ambiente e o PDF original permanecem fora do versionamento. Credenciais de serviços não são variáveis `NEXT_PUBLIC_`; os módulos de SMTP e banco privilegiado usam `server-only`.

As mídias fornecidas permanecem arquivos locais e os três vídeos originais mantêm seus bytes. A listagem carrega apenas capas WebP; simuladores e vídeos continuam sob demanda. O scanner usa assinaturas e regras, não constitui prova matemática de ausência de informação sensível nem análise semântica de cada quadro de vídeo. A autoria do novo commit usa o endereço GitHub noreply da conta verificada, preservando o e-mail pessoal configurado anteriormente no Git local.

## Verificações automatizadas

- `npm test`: 68 testes unitários e de integração aprovados localmente, incluindo os testes de RLS/quota com os SQLs privados presentes. Em uma cópia pública, dois testes de banco são explicitamente ignorados porque esses SQLs não são distribuídos.
- `npm audit --audit-level=low`: zero vulnerabilidades conhecidas após a correção, conforme o registro npm consultado nesta revisão.
- `npm run check:security`: nenhum achado nos arquivos locais e nos 98 blobs históricos anteriores à nova versão.
- `npm run build`, `npm run typecheck` e `npm run check:build`: aprovados; nenhum achado no bundle público.
- `npm run test:browser`: 91/91 cenários aprovados em uma execução completa, sem retries, em 3,7 minutos; 37 desktop, 17 tablet e 37 celular. Capturas desktop e celular também inspecionadas visualmente.
- Após sincronizar a preservação de estado no teste: 24/24 execuções dirigidas aprovadas com dois workers, repetindo os quatro projetos nas três larguras; TypeScript novamente aprovado.
- Índice Git: 154 arquivos preparados e inspecionados, sem achados de confidencialidade. As três legendas VTT fornecidas conservam a linha vazia final e a identidade binária; ela é válida no formato WebVTT.

O Playwright cobre 390, 768 e 1440 px, usando serviços desativados. Testa controles existentes, APIs, ausência de arquivos privados por HTTP, cabeçalhos, sandbox em acesso direto, calculadoras, integração da bieleta, CSV, mídias, teclado e ausência de carregamento antecipado. Orçamentos automáticos: capa até 100 KiB, vídeo até 8 MiB, HTML da ferramenta até 250 KiB e interface JavaScript até 60 KiB.

O teste de preservação de estado avança o modelo antes da troca, confirma a seleção da aba e a pausa do iframe e compara o estado completo, incluindo parâmetros e ângulos. A saída do iframe usa foco e Enter para evitar uma disputa de coordenadas do Chromium observada no CI; as demais transições também cobrem cliques. Não foram adicionados retries para ocultar falhas.

## Limites e operação

A CSP mantém `unsafe-inline` para a hidratação estática do Next.js e os scripts fornecidos dos simuladores. Isso preserva SSG/cache, mas não substitui escape de saída e validação contra XSS. `unsafe-eval` só é admitido em desenvolvimento. Recursos do repositório usam cache de uma hora com revalidação.

Esta revisão não testou o servidor público, a configuração real de Supabase/RLS, a entrega SMTP, DNS, TLS ou regras do provedor de hospedagem. Os testes de quota e validação local não substituem limites de conexão no proxy contra abuso distribuído. Não foi realizado pentest externo nem certificação de acessibilidade ou teste em aparelhos físicos.

O job **Validar versão** pode ser usado como condição de uma futura publicação. Não foi configurada proteção obrigatória de branches nem uma integração de deploy. Envio ao Git não autoriza publicação em produção.
