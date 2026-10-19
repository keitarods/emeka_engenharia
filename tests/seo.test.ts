import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siteOrigin, pageMetadata, serializeJsonLd } from '../lib/seo';

test('SEO rejeita origens locais e inválidas e normaliza domínio público', () => {
  for (const value of ['', 'abc', 'ftp://example.com', 'http://localhost:3000', 'http://127.0.0.1:3100', 'http://[::1]:3000', 'https://preview.local', 'https://user:pass@example.com']) assert.equal(siteOrigin(value), null);
  assert.equal(siteOrigin('https://example.com/'), 'https://example.com');
});
test('cada página recebe canonical e compartilhamento próprios', () => {
  const previous = process.env.SITE_URL;
  try {
    process.env.SITE_URL = 'https://example.com/';
    const metadata = pageMetadata('Torque', 'Cálculo de torque.', '/ferramentas/potencia-torque');
    assert.equal(metadata.alternates?.canonical, 'https://example.com/ferramentas/potencia-torque');
    assert.equal(metadata.openGraph?.description, 'Cálculo de torque.');
    assert.equal(metadata.twitter?.description, 'Cálculo de torque.');
    process.env.SITE_URL = 'http://localhost:3000';
    assert.equal(pageMetadata('Torque', 'Teste', '/ferramentas').alternates, undefined);
  } finally {
    if (previous === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = previous;
  }
});
test('JSON-LD impede fechamento do script por conteúdo editorial', () => {
  const data = { description: '</script><script>alert(1)</script>' };
  const serialized = serializeJsonLd(data);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), data);
});
