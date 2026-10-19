import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('seed editorial é válido, idempotente e não republica registros retirados', { skip: !(existsSync(new URL('../supabase/migrations/202610160001_initial.sql', import.meta.url)) && existsSync(new URL('../supabase/seed.sql', import.meta.url))) ? 'SQLs privados não disponíveis neste checkout' : false }, async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;`);
    await db.exec(await readFile(new URL('../supabase/migrations/202610160001_initial.sql', import.meta.url), 'utf8'));
    const seed = await readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8');
    await db.exec(seed);
    await db.exec(seed);
    assert.equal((await db.query('select * from public.content')).rows.length, 13);
    const robotics = await db.query<{start:string}>("select metadata->>'start_date' as start from public.content where slug='robotica-engenharia'");
    assert.equal(robotics.rows[0].start, '2024-10');
    await db.exec("update public.content set status='draft' where slug='robotica-engenharia'");
    await db.exec(seed);
    await db.exec('set role anon');
    assert.equal((await db.query("select * from public.content where slug='robotica-engenharia'")).rows.length, 0);
    assert.equal((await db.query('select * from public.content')).rows.length, 12);
  } finally {
    await db.close();
  }
});
