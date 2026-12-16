import { execFileSync } from 'node:child_process';

export const forbiddenPath = /(^|\/)(?:\.aws|\.ssh|\.codex|\.agents|\.private|node_modules|\.next|test-results|playwright-report|coverage)(?:\/|$)|(?:^|\/)(?:\.env(?:\..*)?|\.npmrc|\.pypirc|\.netrc|credentials\.json|[^/]*service-account[^/]*\.json)$|\.(?:sql(?:\..*)?|dump|sqlite3?|db|pem|key|p12|pfx|jks|bak|backup|log|zip|tar(?:\.gz)?)$/i;
const patterns = [
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/],
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/],
  ['aws-key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['provider-token', /\b(?:sk-(?:proj-)?[A-Za-z0-9_-]{30,}|xox[baprs]-[A-Za-z0-9-]{20,}|sb_secret_[A-Za-z0-9_-]{20,}|SG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{30,})\b/],
  ['jwt', /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\b/],
  ['client-secret-env', /\bNEXT_PUBLIC_[A-Z0-9_]*(?:SECRET|PASSWORD|SERVICE_ROLE|PRIVATE_KEY)[A-Z0-9_]*\b/],
];
const binaryExtensions = /\.(?:png|jpe?g|webp|ico|mp4|pdf)$/i;
const fakeValue = /^(?:true|false|null|undefined|example|placeholder|dummy|test|fake|changeme|replace|your[_ -]|sua[_ -]|senha[_ -]de[_ -]exemplo|process\.env|\$\{|<)/i;

export function scanText(text, depth = 0) {
  const found = new Set();
  for (const [label, expression] of patterns) if (expression.test(text)) found.add(label);
  for (const match of text.matchAll(/\b(?:https?|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s/:@]+:([^\s/@]+)@([^\s/"'<>]+)/gi)) {
    // URLs fictícias de testes negativos não constituem credenciais de serviços.
    const host = match[2].replace(/:\d+$/, '');
    if (!/(?:^|\.)(?:example\.(?:com|org|net)|localhost)$|\.(?:test|invalid|example)$/i.test(host)) found.add('credential-url');
  }
  for (const match of text.matchAll(/\b(?:api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret|password|passwd|senha|secret[_-]?key|aws_secret_access_key)["']?\s*[:=]\s*["']([^"'\r\n]{8,})["']/gi)) {
    if (!fakeValue.test(match[1]) && !/[{}();]/.test(match[1])) found.add('literal-secret');
  }
  if (depth < 2) {
    const encoded = /(?:atob\(\s*["']|data:[^,\s]{0,120};base64,)([A-Za-z0-9+/]{32,}={0,2})/g;
    for (const match of text.matchAll(encoded)) {
      if (match[1].length > 3_000_000) { found.add('encoded-content-too-large'); continue; }
      for (const code of scanText(Buffer.from(match[1], 'base64').toString('utf8'), depth + 1)) found.add(`encoded:${code}`);
    }
  }
  return [...found];
}

export function imageHasMetadata(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    for (let offset = 8; offset + 12 <= buffer.length;) {
      const length = buffer.readUInt32BE(offset), type = buffer.toString('ascii', offset + 4, offset + 8);
      if (['eXIf', 'tEXt', 'iTXt', 'zTXt'].includes(type)) return true;
      offset += 12 + length;
    }
  }
  if (buffer[0] === 255 && buffer[1] === 216) {
    // APP1/APP13 contém EXIF/XMP/IPTC; JFIF e ICC não são dados pessoais.
    for (let offset = 2; offset + 4 <= buffer.length;) {
      if (buffer[offset] !== 255) break;
      const marker = buffer[offset + 1];
      if ([0xda, 0xd9].includes(marker)) break;
      if ([0xe1, 0xed].includes(marker)) return true;
      const length = buffer.readUInt16BE(offset + 2);
      if (length < 2) break;
      offset += 2 + length;
    }
  }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    for (let offset = 12; offset + 8 <= buffer.length;) {
      const type = buffer.toString('ascii', offset, offset + 4), length = buffer.readUInt32LE(offset + 4);
      if (['EXIF', 'XMP '].includes(type)) return true;
      offset += 8 + length + length % 2;
    }
  }
  return false;
}

export function scanBuffer(file, content, { mode = '100644', build = false, extractPdf = true } = {}) {
  const found = new Set();
  if (!build && file !== '.env.example' && forbiddenPath.test(file)) found.add('private-file');
  if (mode === '120000') found.add('symlink');
  if (content.length > 95 * 1024 * 1024) found.add('oversized-file');
  if (build && file.endsWith('.map')) found.add('browser-source-map');
  // Não ignorar um segredo só porque sua extensão parece binária.
  const text = content.toString('utf8');
  if (build && /data:video\/[a-z0-9.+-]+;base64,/i.test(text)) found.add('embedded-video');
  for (const code of scanText(text)) found.add(code);
  if (file === '.env.example') {
    for (const line of text.split('\n')) {
      if (/^\s*(?:export\s+)?(?:\w*(?:SECRET|PASSWORD|TOKEN|KEY)|CONTACT_(?:FROM|TO)|BREVO_SMTP_USER)\s*=\s*[^\s#]/.test(line)) found.add('populated-env-example');
    }
  }
  if (file.startsWith('public/')) {
    if (/\.(?:map|sql|zip|log)$/i.test(file)) found.add('public-private-artifact');
    if (binaryExtensions.test(file) && imageHasMetadata(content)) found.add('image-metadata-review');
    if (content.subarray(0, 5).toString() === '%PDF-') {
      if (/\/(?:EmbeddedFiles|JavaScript|Launch|OpenAction)\b/.test(text)) found.add('pdf-active-content');
      if (/\/(?:Author|Creator|Subject|Keywords|Metadata)\b/.test(text)) found.add('pdf-metadata-review');
      if (extractPdf) {
        try {
          const extracted = execFileSync('pdftotext', ['-', '-'], { input: content, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 10000, stdio: ['pipe','pipe','ignore'] });
          for (const code of scanText(extracted)) found.add(`pdf:${code}`);
          if (/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(extracted)) found.add('pdf-contact-email');
          if (/(?<!\d)(?:\+55\s*)?\(?\d{2}\)?\s*9?\d{4}[- ]\d{4}(?!\d)/.test(extracted)) found.add('pdf-contact-phone');
          if (/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/.test(extracted)) found.add('pdf-personal-id');
        } catch { found.add('pdf-inspection-unavailable'); }
      }
    }
  }
  return [...found];
}
