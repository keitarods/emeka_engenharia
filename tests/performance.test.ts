import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { projects } from '../lib/repositorio/content';

test('Orçamentos de recursos do repositório evitam regressões de tamanho', () => {
  for (const project of projects) {
    const root = join('public', 'repositorio', 'v1');
    assert.ok(statSync(join(root, `${project.media}.webp`)).size <= 100 * 1024, 'Capa deve permanecer abaixo de 100 KiB');
    assert.ok(statSync(join(root, `${project.media}.mp4`)).size <= 8 * 1024 * 1024, 'Revisar vídeo acima de 8 MiB');
    assert.ok(statSync(join(root, project.tool)).size <= 250 * 1024, 'Ferramenta HTML acima do orçamento');
    assert.ok(!/data:video\//i.test(readFileSync(join(root, project.tool), 'utf8')), 'Não embutir vídeo na ferramenta');
  }
  assert.ok(statSync('public/repositorio/v1/simulator.js').size <= 60 * 1024, 'Interface acima de 60 KiB exige revisão');
});
