import { test } from 'node:test';
import assert from 'node:assert/strict';
import { belt, cylinder, gears, milling, parseInput, shaft, type Calculation } from '../lib/calculators/engine';
import { calculate, calculators, fieldsFor, toolCatalog } from '../lib/calculators/catalog';
const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < Math.max(1, Math.abs(expected)) * 1e-10, `${actual} != ${expected}`);
const values = (calculation: Calculation) => calculation.values.map(item => item.value);

test('entrada aceita decimal brasileiro e rejeita ambiguidades, vazio e não finitos', () => {
  close(parseInput(' 0,05 '), .05); close(parseInput('5.5'), 5.5); close(parseInput('1e3'), 1000);
  for (const input of ['', ' ', '1.000,5', '1,000.5', '1 000', 'Infinity', 'NaN', '0x10', '1e999', '3mm']) assert.throws(() => parseInput(input));
});
test('potência e torque: referência e inversão dos três modos', () => {
  const [torque] = values(shaft('torque', {power:5.5,rpm:1500}));
  close(torque,35.01408748021697);
  close(values(shaft('power',{torque,rpm:1500}))[0],5.5);
  close(values(shaft('rpm',{torque,power:5.5}))[0],1500);
  assert.throws(() => shaft('outro',{}));
  assert.throws(() => shaft('torque',{power:1,rpm:0}));
});
test('polias iguais: dois segmentos retos mais uma circunferência', () => {
  const [length, rpm, ratio, speed, wrap] = values(belt({driver:100,driven:100,center:500,rpm:1500}));
  close(length,1314.1592653589794); close(rpm,1500); close(ratio,1); close(speed,7.853981633974483); close(wrap,180);
});
test('correia desigual: referência geométrica e simetria de troca das polias', () => {
  const input = {driver:100,driven:200,center:500,rpm:1500};
  const a = values(belt(input)); const b = values(belt({...input,driver:200,driven:100}));
  close(a[0],1476.243077261254); close(a[0],b[0]); close(a[1],750); close(b[1],3000); close(a[2]*b[2],1);
  assert.ok(a[4]<180); close(a[4],b[4]);
  assert.throws(() => belt({...input,center:150}));
  assert.throws(() => belt({...input,center:50}));
});
test('engrenagens: dimensões padrão e referência KHK m3 z12/z24', () => {
  const r = values(gears({module:3,driverTeeth:12,drivenTeeth:24,rpm:1000}));
  assert.deepEqual(r.slice(0,9),[2,500,54,36,72,42,78,28.5,64.5]);
  close(r[9],9.42477796076938);
  assert.ok(gears({module:3,driverTeeth:12,drivenTeeth:24,rpm:1000}).notes.some(note=>note.includes('rebaixo')));
  assert.throws(() => gears({module:2,driverTeeth:20.5,drivenTeeth:40,rpm:1000}));
  assert.throws(() => gears({module:2,driverTeeth:2,drivenTeeth:40,rpm:1000}));
});
test('cilindro: força por área, redução pela haste e contrapressão', () => {
  const input = {bore:80,rod:40,pressure:100,backPressure:0};
  const a = values(cylinder(input));
  close(a[0],50.26548245743669); close(a[1],37.69911184307752); close(a[1]/a[0],.75);
  const b = values(cylinder({...input,backPressure:10}));
  close(b[0],46.49557127312894); close(b[1],32.67256359733385);
  assert.throws(() => cylinder({...input,rod:80}));
  assert.throws(() => cylinder({...input,pressure:-1}));
  assert.ok(cylinder({...input,backPressure:100}).notes.length>0);
  assert.ok(values(cylinder({...input,backPressure:100}))[1]<0);
  assert.deepEqual(values(cylinder({...input,pressure:0})).slice(0,2),[0,0]);
});
test('fresamento: referência, inversão Vc/rpm e tempo em corte', () => {
  const input = {diameter:10,feedPerTooth:.05,teeth:4,length:100};
  const a = values(milling('cuttingSpeed',{...input,cuttingSpeed:100}));
  close(a[0],3183.098861837907); close(a[2],636.6197723675814); close(a[4],9.42477796076938);
  const b = values(milling('rpm',{...input,rpm:3000}));
  close(b[1],94.24777960769379); close(b[2],600); close(b[4],10);
  close(values(milling('rpm',{...input,rpm:a[0]}))[1],100);
  assert.throws(() => milling('rpm',{...input,teeth:2.5,rpm:1000}));
  assert.throws(() => milling('invalid',input));
});
test('todas as calculadoras rejeitam campos ausentes, NaN e infinito sem resultado parcial', () => {
  for (const calculator of calculators) for (const mode of calculator.modes?.map(item=>item.key) || ['default']) {
    const fields = fieldsFor(calculator,mode);
    const input = Object.fromEntries(fields.map(field=>[field.key,parseInput(field.initial)]));
    assert.ok(calculate(calculator.slug,mode,input).values.length>0);
    for(const field of fields) for(const invalid of [NaN,Infinity,-Infinity]) assert.throws(()=>calculate(calculator.slug,mode,{...input,[field.key]:invalid}));
    assert.throws(()=>calculate(calculator.slug,mode,{}));
  }
});
test('extremos que transbordam não produzem resultado numérico enganoso', () => {
  assert.throws(()=>shaft('power',{torque:Number.MAX_VALUE,rpm:Number.MAX_VALUE}));
  assert.throws(()=>belt({driver:1,driven:1,center:Number.MAX_VALUE,rpm:1500}));
  assert.throws(()=>gears({module:Number.MAX_VALUE,driverTeeth:20,drivenTeeth:40,rpm:1500}));
  assert.throws(()=>cylinder({bore:Number.MAX_VALUE,rod:40,pressure:100,backPressure:0}));
  assert.throws(()=>milling('rpm',{diameter:10,feedPerTooth:Number.MAX_VALUE,teeth:4,length:100,rpm:Number.MAX_VALUE}));
});
test('catálogo tem nove rotas distintas e sete calculadoras parametrizadas', () => {
  assert.equal(toolCatalog.length,9); assert.equal(new Set(toolCatalog.map(item=>item.slug)).size,9); assert.equal(calculators.length,7);
});
