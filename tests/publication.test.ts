import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { scanText, scanBuffer } from '../scripts/security/scanner.mjs';

// Valores sintéticos são montados em tempo de execução e nunca correspondem a contas reais.
const token = () => ['gh', 'p_', 'A'.repeat(36)].join('');
test('Scanner não ignora segredos em extensões binárias nem HTML Base64 incorporado', () => {
  assert.ok(scanBuffer('public/photo.png', Buffer.from(token())).includes('github-token'));
  const encoded = Buffer.from(token()).toString('base64');
  assert.ok(scanText(`atob('${encoded}')`).includes('encoded:github-token'));
  assert.ok(scanText(`data:text/html;base64,${encoded}`).includes('encoded:github-token'));
  assert.deepEqual(scanText('token fictício, sem valores'), []);
});
test('Scanner detecta arquivos privados, symlinks, source maps e exemplos de ambiente preenchidos', () => {
  for (const file of ['.env.local', '.aws/credentials', '.private/profile.pdf', 'public/debug.sql', 'backup.zip', '.npmrc']) assert.ok(scanBuffer(file, Buffer.from('')).includes('private-file'));
  assert.ok(scanBuffer('public/profile.pdf', Buffer.from('path'), { mode: '120000' }).includes('symlink'));
  assert.ok(scanBuffer('.next/static/app.js.map', Buffer.from('{}'), { build: true }).includes('browser-source-map'));
  assert.ok(scanBuffer('.next/static/app.js', Buffer.from('data:video/mp4;base64,AAAA'), { build: true }).includes('embedded-video'));
  assert.ok(scanBuffer('.env.example', Buffer.from(['CONTACT_HASH_', 'SECRET=not-empty'].join(''))).includes('populated-env-example'));
  assert.deepEqual(scanBuffer('.env.example', Buffer.from('SITE_URL=http://localhost:3000\nCONTACT_TO=\n')), []);
});
test('Scanner detecta dados de autenticação e não confunde URL de teste negativo com conta real', () => {
  assert.ok(scanText(['https://operator:', 'some-secret-value', '@db.company.net'].join('')).includes('credential-url'));
  assert.deepEqual(scanText('https://user:pass@example.test'), []);
  assert.ok(scanText(['pass', 'word="real-looking-value"'].join('')).includes('literal-secret'));
});
test('Scanner sinaliza metadados de imagem para revisão sem imprimir o conteúdo', () => {
  const header = Buffer.from([137,80,78,71,13,10,26,10]);
  const chunk = Buffer.alloc(12); chunk.writeUInt32BE(0); chunk.write('eXIf', 4);
  assert.ok(scanBuffer('public/photo.png', Buffer.concat([header, chunk])).includes('image-metadata-review'));
});
test('Gate real examina arquivos novos, índice e histórico removido; saída nunca contém valores', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'emeka-publication-'));
  const runGit = (...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' });
  const scanner = resolve('scripts/check-publication.mjs');
  const run = (...args: string[]) => {
    try { return { failed: false, output: execFileSync(process.execPath, [scanner, ...args], { cwd, encoding: 'utf8' }) }; }
    catch (error) { return { failed: true, output: String((error as {stdout?: string}).stdout || '') }; }
  };
  try {
    runGit('init', '-q'); runGit('config','user.name','Security test'); runGit('config','user.email','test@example.invalid');
    writeFileSync(join(cwd, 'README.md'), 'Safe content'); runGit('add','README.md'); runGit('commit','-qm','fixture');
    writeFileSync(join(cwd, 'new-file.txt'), token());
    const newFile = run(); assert.equal(newFile.failed, true); assert.ok(newFile.output.includes('github-token')); assert.ok(!newFile.output.includes(token()));
    assert.equal(run('--staged').failed, false);
    runGit('add','new-file.txt'); assert.equal(run('--staged').failed, true); runGit('commit','-qm','synthetic fixture');
    runGit('rm','-q','new-file.txt'); runGit('commit','-qm','remove synthetic fixture');
    assert.equal(run('--staged').failed, false);
    const history = run('--history'); assert.equal(history.failed, true); assert.ok(history.output.includes('history:new-file.txt')); assert.ok(!history.output.includes(token()));
    mkdirSync(join(cwd, 'public')); writeFileSync(join(cwd, '.gitignore'), '*.log\n'); writeFileSync(join(cwd, 'public', 'debug.log'), 'private');
    assert.equal(run().failed, true);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
