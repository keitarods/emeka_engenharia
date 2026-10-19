import { execFileSync } from 'node:child_process';

// Examina o conteúdo do índice Git: nunca imprime valores potencialmente secretos.
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
if (!files.length) throw new Error('Nenhum arquivo preparado para publicação. Execute git add primeiro.');
const forbidden = /(^|\/)(?:\.aws|\.ssh|\.codex|\.agents|\.private|node_modules|\.next|test-results|playwright-report)(?:\/|$)|(?:^|\/)\.env(?:\..*)?$|\.(?:sql(?:\..*)?|dump|sqlite3?|db|pem|key|p12|pfx|jks|bak|backup|log)$/i;
const patterns = [
  ['chave privada', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['token GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/],
  ['chave AWS', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['token de provedor', /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{30,}|xox[baprs]-[A-Za-z0-9-]{20,}|sb_secret_[A-Za-z0-9_-]{20,})\b/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\b/],
];
let failures = 0;
for (const file of files) {
  if (file !== '.env.example' && forbidden.test(file)) { console.error(`${file}: arquivo privado/proibido`); failures++; continue; }
  const content = execFileSync('git', ['show', `:${file}`], { maxBuffer: 110 * 1024 * 1024 });
  if (content.length > 95 * 1024 * 1024) { console.error(`${file}: arquivo grande demais para o fluxo Git`); failures++; }
  if (/\.(?:png|jpe?g|webp|ico|mp4|pdf)$/i.test(file)) continue;
  const text = content.toString('utf8');
  for (const [label, expression] of patterns) {
    if (expression.test(text)) { console.error(`${file}: possível ${label} (valor omitido)`); failures++; }
  }
  if (file === '.env.example') {
    for (const line of text.split('\n')) {
      if (/^(?:.*(?:SECRET|PASSWORD|TOKEN|KEY)|CONTACT_(?:FROM|TO)|BREVO_SMTP_USER)\s*=\s*\S/.test(line)) {
        console.error(`${file}: exemplo de variável sensível deve estar vazio`); failures++;
      }
    }
  }
}
if (failures) process.exitCode = 1;
else console.log(`${files.length} arquivos conferidos no índice: nenhum SQL, arquivo privado ou padrão de credencial detectado. Revisão manual de dados pessoais e binários continua necessária.`);
