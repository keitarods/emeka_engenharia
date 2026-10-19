import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, calculateMass, quantities, type Quantity, type MassInput } from '../lib/engineering';
function close(a: number, b: number) { assert.ok(Math.abs(a-b) <= Math.max(1, Math.abs(b))*1e-10, `${a} ≠ ${b}`); }
test('referências de conversão nas sete grandezas', () => {
  close(convert(1,'comprimento','in','mm'),25.4);
  close(convert(1,'area','m²','mm²'),1e6);
  close(convert(1,'volume','m³','L'),1000);
  close(convert(1,'massa','lb','kg'),.45359237);
  close(convert(1,'forca','kgf','N'),9.80665);
  close(convert(1,'pressao','MPa','N/mm²'),1);
  close(convert(1,'torque','lbf·ft','N·m'),1.3558179483314);
});
test('ida e volta para todas as unidades; zero e valores negativos', () => {
  for (const q of Object.keys(quantities) as Quantity[]) { const units = Object.keys(quantities[q].units); for(const from of units) for(const to of units) for(const n of [0,-31.5,1000]) close(convert(convert(n,q,from,to),q,to,from), n); }
});
test('conversor rejeita entrada inválida e grandezas incompatíveis', () => {
  for(const value of [NaN,Infinity,-Infinity]) assert.throws(() => convert(value,'massa','kg','g'));
  assert.throws(() => convert(1,'massa','kg','N'));
  assert.throws(() => convert(1,'torque','N·m','J'));
  assert.throws(() => convert(1,'massa','toString','kg'));
  assert.throws(() => convert(1,'invalida' as Quantity,'kg','g'));
  assert.throws(() => convert(Number.MAX_VALUE,'comprimento','km','mm'));
});
test('massa de chapa 1m × 1m × 10mm = 78,5kg', () => {
  const result = calculateMass({shape:'chapa',length:1000,width:1000,thickness:10,density:7850}); close(result.mass,78.5); close(result.volume,.01); close(result.massPerMeter,78.5);
});
test('referências independentes para barra e tubos', () => {
  close(calculateMass({shape:'barra',length:1000,diameter:100,density:7850}).mass,61.653755826699694);
  close(calculateMass({shape:'tubo-redondo',length:1000,diameter:100,thickness:5,density:7850}).mass,11.71421360707294);
  close(calculateMass({shape:'tubo-retangular',length:1000,width:100,height:50,thickness:5,density:7850}).mass,10.99);
});
test('dimensões, densidade e espessuras inválidas', () => {
  const base: MassInput = {shape:'tubo-retangular',length:1000,width:100,height:50,thickness:5,density:7850};
  for(const key of ['length','width','height','thickness','density']) for(const value of [0,-1,NaN,Infinity]) assert.throws(() => calculateMass({...base,[key]:value}));
  assert.throws(() => calculateMass({...base,thickness:25}));
  assert.throws(() => calculateMass({...base,shape:'tubo-redondo',diameter:10,thickness:5}));
  assert.throws(() => calculateMass({...base,shape:'barra',diameter:undefined}));
});
test('massa escala com densidade e comprimento', () => {
  const a: MassInput = {shape:'chapa',length:1000,width:100,thickness:10,density:2700};
  close(calculateMass({...a,length:2000,density:5400}).mass,4*calculateMass(a).mass);
});
