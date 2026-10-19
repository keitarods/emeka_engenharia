import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
test('RLS real: publicação, administração, autoatribuição e quota privada', { skip: !(existsSync(new URL('../supabase/migrations/202610160001_initial.sql', import.meta.url))) ? 'SQLs privados não disponíveis neste checkout' : false }, async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid$$;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;
      insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');`);
    await db.exec(await readFile(new URL('../supabase/migrations/202610160001_initial.sql',import.meta.url),'utf8'));
    await db.exec(`insert into private.administrators values ('00000000-0000-0000-0000-000000000001');
      insert into public.content(kind,slug,title,status,disclosure_approved,published_at) values
      ('project','publico','Publicado','published',true,now()),('project','privado','Rascunho','draft',false,null);
      set role anon;`);
    assert.equal((await db.query('select * from public.content')).rows.length,1);
    assert.equal((await db.query("select * from public.content where slug='privado'")).rows.length,0);
    await assert.rejects(db.exec("insert into public.content(kind,slug,title) values ('article','ataque','Ataque')"));
    await assert.rejects(db.exec('select * from private.administrators'));
    await assert.rejects(db.exec('select * from private.contact_quota'));
    await assert.rejects(db.query('select public.consume_contact_quota($1)', ['a'.repeat(64)]));
    await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);`);
    assert.equal((await db.query('select * from public.content')).rows.length,1);
    await assert.rejects(db.exec("insert into public.content(kind,slug,title) values ('article','ataque','Ataque')"));
    await db.exec("update public.content set title='Invadido'; delete from public.content;");
    assert.equal((await db.query<{title:string}>('select title from public.content')).rows[0].title,'Publicado');
    await assert.rejects(db.exec("insert into private.administrators values ('00000000-0000-0000-0000-000000000002')"));
    await db.exec("select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)");
    assert.equal((await db.query('select * from public.content')).rows.length,2);
    await db.exec("insert into public.content(kind,slug,title) values ('article','novo','Novo'); update public.content set title='Atualizado' where slug='novo';");
    await assert.rejects(db.exec("update public.content set status='published' where slug='novo'"));
    await db.exec("update public.content set status='published',disclosure_approved=true,published_at=now() where slug='novo'; delete from public.content where slug='novo'; reset role; set role service_role;");
    for(let n=0;n<4;n++) { const r=await db.query<{allowed:boolean}>('select public.consume_contact_quota($1) as allowed',['a'.repeat(64)]); assert.equal(r.rows[0].allowed,n<3); }
    // Novos e-mails não contornam o limite global compartilhado entre instâncias.
    for(let n=0;n<26;n++) assert.equal((await db.query<{allowed:boolean}>('select public.consume_contact_quota($1) as allowed',[n.toString(16).padStart(64,'0')])).rows[0].allowed,true);
    assert.equal((await db.query<{allowed:boolean}>('select public.consume_contact_quota($1) as allowed',['b'.repeat(64)])).rows[0].allowed,false);
    await db.exec("reset role; update private.contact_quota set started_at=now()-interval '11 minutes'; set role service_role;");
    assert.equal((await db.query<{allowed:boolean}>('select public.consume_contact_quota($1) as allowed',['a'.repeat(64)])).rows[0].allowed,true);
  } finally { await db.close(); }
});
