import test from 'node:test';
import assert from 'node:assert/strict';
import { contactOrigin, handleContactRequest, CONTACT_BODY_LIMIT } from '../lib/security/contact-request';
import { applicationCsp, simulatorCsp, securityHeaders } from '../lib/security/headers';
import { safeImageUrl, safeSourceUrl } from '../lib/security/content-urls';
import { serializeJsonLd } from '../lib/seo';
import { createRequire } from 'node:module';
import type { ContactDependencies } from '../lib/contact';

const site = 'https://emeka.example';
const payload = { name: 'Pessoa de teste', email: 'person@example.com', message: 'Mensagem suficientemente longa para o ensaio.', website: '' };
const request = (body: BodyInit = JSON.stringify(payload), headers: Record<string,string> = {}) => new Request(`${site}/api/contato`, {
  method: 'POST', body, headers: { origin: site, 'content-type': 'application/json', ...headers }, duplex: 'half',
} as RequestInit);
const deps = (send: ContactDependencies['send'] = async () => {}) => ({ configured: true, allow: async () => true, send });
const unreachable = () => { throw new Error('Serviço não deveria ser acessado'); };

test('Origem: configuração malformada, credenciais e esquemas não HTTP falham fechados', async () => {
  for (const value of [undefined, '', 'not a URL', 'javascript:alert(1)', 'https://user:pass@example.test']) {
    assert.equal(contactOrigin(value), null);
    const response = await handleContactRequest(request(), { siteUrl: value, dependencies: unreachable });
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.ok(!JSON.stringify(await response.json()).includes('stack'));
  }
  assert.equal(contactOrigin('https://emeka.example/path'), site);
  assert.equal(contactOrigin('http://localhost:3100'), 'http://localhost:3100');
});

test('Contato HTTP: CSRF, formato e método são rejeitados antes dos serviços', async () => {
  for (const origin of ['null', 'https://evil.example', `${site}.evil.test`, `${site}/`]) {
    assert.equal((await handleContactRequest(request('{}', { origin }), { siteUrl: site, dependencies: unreachable })).status, 403);
  }
  assert.equal((await handleContactRequest(request('{}', { 'content-type': 'text/plain' }), { siteUrl: site, dependencies: unreachable })).status, 415);
  const get = new Request(`${site}/api/contato`, { headers: { origin: site } });
  assert.equal((await handleContactRequest(get, { siteUrl: site, dependencies: unreachable })).status, 405);
});

test('Limite de corpo vale para Content-Length declarado e streaming sem comprimento confiável', async () => {
  const cases = [
    request('{}', { 'content-length': String(CONTACT_BODY_LIMIT + 1) }),
    request('a'.repeat(CONTACT_BODY_LIMIT + 1), { 'content-length': '1' }),
    request(new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(12_001)); controller.enqueue(new Uint8Array(12_000)); controller.close(); } })),
  ];
  for (const req of cases) assert.equal((await handleContactRequest(req, { siteUrl: site, dependencies: unreachable })).status, 413);
  assert.equal((await handleContactRequest(request('{}', { 'content-length': '-1' }), { siteUrl: site, dependencies: unreachable })).status, 400);
});

test('Corpo lento expira e cancela a leitura, mesmo se a fonte não resolver o cancelamento', async () => {
  let cancelled = false;
  const stream = new ReadableStream({ cancel() { cancelled = true; return new Promise(() => {}); } });
  const response = await handleContactRequest(request(stream), { siteUrl: site, dependencies: unreachable, readTimeoutMs: 20 });
  assert.equal(response.status, 408);
  assert.equal(cancelled, true);
});

test('JSON, UTF-8 e abortos inválidos não vazam dados nem chamam serviços', async () => {
  for (const body of ['{malformed', new Uint8Array([0xff,0xfe])]) {
    assert.equal((await handleContactRequest(request(body), { siteUrl: site, dependencies: unreachable })).status, 400);
  }
  const controller = new AbortController(); controller.abort();
  const req = new Request(`${site}/api/contato`, { method: 'POST', body: '{}', signal: controller.signal, headers: { origin: site, 'content-type': 'application/json' } });
  assert.equal((await handleContactRequest(req, { siteUrl: site, dependencies: unreachable })).status, 400);
});

test('Contato válido só responde sucesso após envio; erros do provedor continuam genéricos', async () => {
  let sent = 0;
  const response = await handleContactRequest(request(), { siteUrl: site, dependencies: () => deps(async () => { sent++; }) });
  assert.equal(response.status, 200); assert.equal(sent, 1);
  const failure = await handleContactRequest(request(), { siteUrl: site, dependencies: () => deps(async () => { throw Error('sensitive provider detail'); }) });
  assert.equal(failure.status, 503);
  assert.ok(!(await failure.text()).includes('sensitive'));
});

test('CSP conserva renderização estática e restringe documento, formulário e conexões', () => {
  const app = applicationCsp();
  for (const directive of ["base-uri 'none'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'", "connect-src 'self'"]) assert.ok(app.includes(directive));
  assert.ok(!app.includes('unsafe-eval')); assert.ok(applicationCsp(true).includes('unsafe-eval'));
  const isolated = simulatorCsp();
  for (const directive of ["base-uri 'none'", "form-action 'none'", "connect-src 'none'", "frame-ancestors 'self'", 'sandbox allow-scripts allow-downloads']) assert.ok(isolated.includes(directive));
  for (const permission of ['allow-same-origin', 'allow-top-navigation', 'allow-popups', 'allow-forms']) assert.ok(!isolated.includes(permission));
  assert.ok(securityHeaders().flatMap(rule => rule.headers).some(header => header.key === 'X-Frame-Options' && header.value === 'DENY'));
  assert.ok(applicationCsp(false, 'https://storage.example').includes('https://storage.example/storage/v1/object/public/'));
  assert.ok(!applicationCsp(false, 'https://user:pass@example.test').includes('example.test'));
});

test('URLs editoriais rejeitam esquemas executáveis, credenciais e escapes do storage público', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hello', '//evil.test', 'https://user:pass@example.test']) assert.equal(safeSourceUrl(url), false);
  assert.ok(safeSourceUrl('https://example.org/article'));
  assert.ok(safeImageUrl('/images/photo.webp'));
  const storage = 'https://storage.example';
  assert.ok(safeImageUrl(`${storage}/storage/v1/object/public/photos/photo.png`, storage));
  for (const url of ['//evil.test/photo.png', '/images/../private.png', `${storage}.evil.test/storage/v1/object/public/photo.png`, `${storage}/storage/v1/object/public/../../private/photo.png`, `${storage}/storage/v1/object/public/%2e%2e/private.png`, `${storage}/storage/v1/object/public/%2Fprivate.png`, `https://user:pass@storage.example/storage/v1/object/public/photo.png`]) assert.equal(safeImageUrl(url, storage), false);
});

test('JSON-LD não permite encerrar o elemento script', () => {
  const attack = '</script><script>alert(1)</script>';
  const encoded = serializeJsonLd({ name: attack });
  assert.ok(!encoded.includes('<')); assert.equal(JSON.parse(encoded).name, attack);
});

test('Lockfile exige versão corrigida de semver no ramo 7', () => {
  const require = createRequire(import.meta.url);
  const lock = require('../package-lock.json');
  const version = lock.packages['node_modules/semver'].version.split('.').map(Number);
  assert.ok(version[0] > 7 || version[0] === 7 && (version[1] > 8 || version[1] === 8 && version[2] >= 6));
});
