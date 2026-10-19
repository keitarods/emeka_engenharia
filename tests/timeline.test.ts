import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupTimeline, startDate } from '../lib/timeline';
import { localTimeline, localProfile, localEditorial } from '../lib/editorial';

test('eventos aparecem no início e não no ano de conclusão', () => {
  const mba = localTimeline.find(event => event.slug === 'mba-data-science')!;
  const robotics = localTimeline.find(event => event.slug === 'robotica-engenharia')!;
  const groups = groupTimeline([robotics, mba]);
  assert.deepEqual(groups.map(group => group.year), ['2022', '2024']);
  assert.equal(groups[0].items[0].slug, 'mba-data-science');
  assert.equal(startDate(robotics), '2024-10');
});

test('cargos no mesmo ano são ordenados pelo mês sem modificar a entrada', () => {
  const input = localTimeline.filter(event => startDate(event)?.startsWith('2019')).reverse();
  const original = input.map(event => event.slug);
  const groups = groupTimeline(input);
  assert.deepEqual(groups[0].items.map(event => event.slug), ['engenheiro-zanardo', 'entrada-solinftec']);
  assert.deepEqual(input.map(event => event.slug), original);
});

test('conteúdo legado usa primeiro ano; evento sem data não recebe ano inventado', () => {
  const legacy = { ...localTimeline[0], metadata: {}, date_label: 'ago. 2012–dez. 2013' };
  const undated = { ...legacy, id: 'sem-data', date_label: null };
  assert.equal(startDate(legacy), '2012');
  assert.equal(startDate(undated), undefined);
  assert.deepEqual(groupTimeline([undated, legacy]).map(group => group.year), ['2012', 'Sem data']);
});

test('base local disponibiliza somente perfil e marcos conferidos', () => {
  assert.equal(localProfile.title, 'Matheus Keitaro');
  assert.equal(localTimeline.length, 12);
  for (const kind of ['article', 'project', 'material', 'tool'] as const) assert.deepEqual(localEditorial(kind), []);
  assert.ok(localTimeline.every(event => event.status === 'published' && startDate(event)));
});
