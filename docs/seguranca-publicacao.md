# Revisão para publicação — 18/10/2026

## Escopo

Revisão do código e dos arquivos preparados para o primeiro envio ao GitHub. O repositório de destino é público. A revisão não altera serviços de produção, banco de dados ou hospedagem.

## Resultado

- `npm audit`: zero vulnerabilidades conhecidas reportadas para o lockfile revisado, incluindo dependências de desenvolvimento.
- Nenhuma credencial real encontrada pela busca de padrões no conteúdo candidato ao commit. O exemplo `user:pass` em domínio fictício pertence a um teste negativo de validação de URLs.
- Arquivos SQL, seed, dumps, bancos locais, credenciais, arquivos de ambiente reais, logs e backups excluídos. `.env.example` contém nomes de variáveis e valores públicos de configuração; chaves e senhas permanecem vazias.
- E-mail pessoal removido do PDF público do perfil. Metadados e anexos do PDF foram removidos; o original permanece em `.private/`, fora do Git e de `public/`.
- Nenhum bloco EXIF, XMP ou IPTC encontrado nas imagens verificadas.
- Código de acesso privilegiado ao Supabase e SMTP restrito ao servidor. Não há uso de `NEXT_PUBLIC_` para segredos.
- Contato revisado: validação de entrada, origem, limite de corpo, honeypot, quotas persistentes, destinatário fixo, TLS no SMTP e mensagens de erro sem detalhes internos. Conteúdo editorial é renderizado como texto pelo React; dados estruturados escapam o caractere `<`.

## Verificação antes de cada envio

Prepare os arquivos no Git e execute `npm run check:publication`. O script lê o índice e sinaliza arquivos privados, SQLs e padrões comuns de credenciais sem imprimir seus valores. Revise também os binários e os dados pessoais; detecção por padrões não identifica todos os tipos de segredo.

Os testes do código público e o build foram executados. Os testes de banco só executam quando os SQLs privados estão disponíveis localmente. Uma cópia exportada do índice também foi testada sem esses SQLs.

## Limites

Auditoria de dependências e revisão estática não garantem ausência de vulnerabilidades. Configuração da hospedagem, permissões reais do Supabase, entrega SMTP e controles de abuso em produção não foram testados. O limite global de envio reduz volume, mas pode ser esgotado por abuso; proteção adicional no proxy ou WAF deve ser considerada conforme o tráfego. O conteúdo profissional e as mídias solicitadas para o site continuam públicos.

## Validação final

- Testes locais e testes da cópia exportada do índice: passaram.
- TypeScript e build de produção: passaram.
- Navegador: 34 cenários validados em desktop e celular. Dois seletores antigos do teste de catálogo foram ajustados para limitar a busca à região do catálogo, e os dois cenários foram reexecutados com sucesso.
- Autor do primeiro commit usa o endereço `noreply` do GitHub.
