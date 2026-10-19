import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactSchema, handleContact, type ContactDependencies } from '../lib/contact';
const valid = {name:'Maria Silva',email:'maria@example.com',message:'Quero saber mais sobre o conversor.',website:''};
const deps: ContactDependencies = {configured:true,allow:async()=>true,send:async()=>{}};
test('validação rejeita campos vazios, injeção de cabeçalho e honeypot', () => {
  for(const value of [{...valid,name:''},{...valid,email:'a@b.com\r\nBcc: c@d.com'},{...valid,name:'Maria\nBcc: x'},{...valid,message:'curta'},{...valid,message:'a'.repeat(5001)},{...valid,website:'https://spam.test'},{...valid,admin:true}]) assert.equal(contactSchema.safeParse(value).success,false);
});
test('validação falha antes de chamar serviços', async () => { const r = await handleContact({}, {...deps,allow:async()=>{throw Error('não chamar');}}); assert.equal(r.status,400); });
test('não simula sucesso quando não configurado', async () => { let sent=false; const r=await handleContact(valid,{...deps,configured:false,send:async()=>{sent=true;}}); assert.equal(r.status,503); assert.equal(sent,false); });
test('limite bloqueia envio', async () => { let sent=false; const r=await handleContact(valid,{...deps,allow:async()=>false,send:async()=>{sent=true;}}); assert.equal(r.status,429); assert.equal(sent,false); });
test('falha de SMTP e falha da quota não revelam detalhes', async () => {
  for(const d of [{...deps,send:async()=>{throw Error('smtp senha secreta');}},{...deps,allow:async()=>{throw Error('db senha secreta');}}]) { const r=await handleContact(valid,d); assert.equal(r.status,503); assert.ok(!r.message.includes('secreta')); }
});
test('sucesso apenas depois da resolução do envio', async () => { let sent=false; const r=await handleContact(valid,{...deps,send:async c=>{assert.equal(c.email,valid.email);sent=true;}}); assert.equal(sent,true); assert.equal(r.status,200); });
