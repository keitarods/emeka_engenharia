# Conteúdo confirmado e curadoria

## Fontes recebidas e incorporadas

- `Profile-1.pdf`, fornecido em 17/10/2026: seis páginas do perfil de Matheus Keitaro. Uma versão com contato pessoal removido está disponível para download em `/documents/matheus-keitaro-linkedin.pdf`, conforme o pedido de inclusão do PDF.
- Foto enviada no chat, localizada em `/tmp/mozilla-temp-1680271962` e conferida visualmente contra o anexo. Copiada sem alteração para `/images/matheus-keitaro.png`; o enquadramento responsivo usa CSS e a otimização é feita por Next Image. Nenhum rosto foi gerado ou substituído.
- Linha do tempo enviada no chat: referência narrativa dos marcos de SENAI/primeiro emprego, UniToledo, Zanardo, Solinftec, MBA e robótica.

O PDF substitui os resultados indexados incompletos usados na etapa anterior. As datas explícitas do PDF prevalecem sobre as posições aproximadas das faixas na imagem. Os textos são uma síntese em primeira pessoa; não acrescentam clientes, métricas ou projetos não confirmados. O PDF para download mantém o conteúdo original fornecido pelo titular.

## Cruzamento dos eventos

| Início | Evento e período detalhado | Evidência |
| --- | --- | --- |
| 2012 | SENAI 2012–2013; aprendiz na IMF de ago. 2012 a dez. 2013 | Linha do tempo + PDF p. 5–6 |
| 2014 | Engenharia Mecânica na UniToledo, 2014–2018 | Linha do tempo + PDF p. 6 |
| fev. 2016 | Estágio na Zanardo até ago. 2017 | Linha do tempo + PDF p. 5 |
| ago. 2017 | Projetista Mecânico na Zanardo até jan. 2019 | PDF p. 5; detalha a efetivação mencionada na imagem |
| jan. 2019 | Engenheiro Mecânico na Zanardo até set. 2019 | PDF p. 4–5 |
| set. 2019 | Desenvolvedor de Soluções Jr. na Solinftec até fev. 2022 | Linha do tempo + PDF p. 3–4 |
| 2020 | Data Science Academy, 2020–2021 | PDF p. 6 |
| mar. 2022 | Desenvolvedor de Soluções PL até fev. 2023 | PDF p. 3 |
| mai. 2022 | MBA USP/Esalq até fev. 2024 | Linha do tempo + PDF p. 6 |
| mar. 2023 | Tech Lead até out. 2024 | PDF p. 2–3 |
| out. 2024 | Desenvolvedor de Soluções Robóticas Sr., atual no PDF | Linha do tempo + PDF p. 1–2 |
| abr. 2026 | Cofundador da EK Steel, atual no PDF | PDF p. 4; acrescentado à narrativa da imagem |

### Precisões e pontos de revisão

A imagem descreve dois anos de aprofundamento no SENAI; o vínculo de aprendiz no PDF é ago. 2012–dez. 2013. Ambos aparecem separadamente no texto, sem atribuir dois anos completos ao emprego. O posicionamento gráfico de Robótica e Engenharia não informa um mês inequívoco: foi adotado outubro de 2024, início explícito do cargo no PDF. Se a imagem pretendia marcar participação em robótica anterior à mudança de cargo, o titular deve confirmar esse outro marco antes de acrescentá-lo.

Não se calculam datas a partir das durações relativas do LinkedIn, que podem estar arredondadas. Meses conhecidos são preservados; eventos com precisão apenas anual não recebem meses ou dias inventados. “Atual” reproduz a situação informada no PDF recebido, sem prometer atualização automática.

O sufixo CEA não virou certificação pública adicional. Cursos de idiomas e listas completas de certificações não foram incluídos na linha principal, para manter o foco nos marcos de engenharia; continuam no PDF original.

## Implementação e persistência

`lib/editorial.ts` contém o perfil e 12 eventos revisados. São usados **somente quando o Supabase não está configurado**, mantendo a versão local funcional. Quando há banco configurado, ele é a fonte exclusiva: um registro retirado de publicação nunca reaparece por fallback local.

`supabase/seed.sql` importa o mesmo conteúdo opcionalmente após a migration inicial. Usa `ON CONFLICT DO NOTHING`: não sobrescreve edições nem republica rascunhos existentes. Nenhum serviço real foi alterado. Execute o seed apenas no projeto isolado destinado a este site.

Cada marco usa `metadata.start_date` com `AAAA` ou `AAAA-MM`. O componente agrupa pelo ano de início e ordena pelo mês conhecido, mantendo vários eventos no mesmo ano. `date_label` exibe o período completo dentro do título clicável. Registros antigos podem usar o primeiro ano de `date_label`; registros sem data ficam em “Sem data”, sem inferir um ano.

Os detalhes usam HTML nativo `details`/`summary`, acessível por mouse, toque e teclado e funcional sem JavaScript. A ordem é cronológica em desktop e celular. As competências ficam dentro dos eventos que as contextualizam.

## Organização editorial

Todos os registros começam com `status = 'draft'`. Para publicar, conferir fatos e autorização, definir `disclosure_approved = true`, `published_at` e `status = 'published'`. O banco rejeita publicação sem aprovação explícita. `sort_order` determina a ordem, seguido de data decrescente. O slug aceita letras minúsculas, números e hífens e é único dentro de cada tipo.

| Tipo (`kind`) | Uso dos campos |
| --- | --- |
| `profile` | `title`: nome público confirmado; `summary`: apresentação; `body`: texto sobre a trajetória; `image_url`: foto autêntica. Manter apenas um perfil publicado. |
| `timeline` | `title`: cargo ou marco confirmado; `date_label`: período fiel à fonte; `summary` e `body`: contexto e competências. Ordenar com `sort_order`. |
| `project` | `title`, `summary`, `category`, `tags`, `body`; `metadata` pode ter as chaves textuais Contexto, Desafio, Minha participação, Solução, Resultados. Não preencher resultados sem evidência. |
| `article` | `title`, `summary`, `body`, `category`, `tags`. Curadoria usa comentário próprio em `body`, `source_url` original e `source_date`. Não reproduzir matérias integralmente. |
| `material` | Reservado para futuros materiais reais. Biblioteca e download não implementados nesta fase. |
| `tool` | Reservado para ampliação do catálogo. As duas ferramentas locais são versionadas em código. Não publicar integração do Modelador antes de validá-la. |

`metadata` aceita objeto com valores string. Textos são apresentados literalmente: tags HTML não são executadas. `source_url` aceita HTTP(S). Datas sem precisão devem permanecer em `date_label`, sem inventar dia ou mês.

Imagens: arquivo autorizado em `public/` com URL como `/perfil.jpg`, ou URL pública do Storage do projeto configurado. O Next otimiza essas imagens. Arquivos em public e buckets públicos ficam acessíveis independentemente de RLS do conteúdo: **somente materiais já aprovados para divulgação** podem ficar nesses locais. A criação e políticas de buckets privados para rascunhos ficam para a etapa de gestão de arquivos; não foi criado bucket público automaticamente.

## Sequência de conferência

1. Revisar com o titular o conteúdo sintetizado do PDF e da linha do tempo; receber demais redes sociais e projetos autorizados.
2. Montar tabela de fatos com fonte, data e autorização. Comparar LinkedIn e apresentação; registrar divergências para confirmação.
3. Publicar somente fatos conferidos; inserir foto real com corte autorizado.
4. Revisar versão mobile, títulos, apresentação e links antes da publicação.
5. Avaliar o código e direitos de uso do Modelador separadamente: dependências, autenticação, dados persistidos, runtime e interface de integração.

A integração futura do Modelador deve morar em módulo próprio sob ferramentas, sem reutilizar automaticamente dados, usuários ou credenciais da EK Steel. Não há dependência de contas de visitantes para os utilitários gratuitos.

Arquivos SQL e seeds mencionados neste documento são locais e não são enviados ao GitHub.
