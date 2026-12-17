import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
const load=createRequire(import.meta.url);
const energy=load('../public/repositorio/v1/energy.js');
const {Rig,BASE}=load('../public/repositorio/v1/modelos/freios.js');
const {Model,defaults}=load('../public/repositorio/v1/modelos/engine.js');
const planet=load('../public/repositorio/v1/modelos/planetaria.js');

test('Referências elétricas de bomba, compressor e motor',()=>{
  assert.equal(energy.pump(150,6),2);
  assert.equal(energy.pump(150,0),0);
  assert.ok(Math.abs(energy.air(7,120)-.69314718)<1e-7);
  const m=planet.calculate({...planet.defaults});
  assert.ok(Math.abs(energy.drive(m,false)-1/.9)<1e-9);
  assert.ok(Math.abs(energy.drive(m,true)-4.44444444)<1e-7);
});

test('O corte mantém pressão sem consumir mais energia, mas o alívio consome',()=>{
  const rig=new Rig({...BASE});
  let wh=0;
  rig.onPower=(p:number,q:number,h:number)=>{wh+=energy.pump(p,q)*h/3.6};
  rig.action('release');
  rig.step(3);
  const initial=wh;
  assert.ok(initial>0 && Math.abs(rig.p-BASE.cutoff)<1e-8);
  rig.step(3);
  assert.equal(wh,initial);
  rig.action('relief');
  rig.step(2);
  const before=wh;
  rig.step(3.6);
  assert.ok(Math.abs(wh-before-25*2.5/450)<1e-7);
});

test('Levante integra o tempo físico, inclusive o desvio em neutro',()=>{
  const m=new Model({...defaults});
  let wh=0;
  m.onPower=(p:number,q:number,h:number)=>{wh+=energy.pump(p,q)*h/3.6};
  m.step(.1);
  assert.equal(wh,0);
  m.command('extend');
  m.step(.5);
  assert.ok(wh>0);
  m.command('hold');
  const before=wh;
  m.step(.36);
  assert.ok(Math.abs(wh-before-7.16*6/4500)<1e-7);
});
