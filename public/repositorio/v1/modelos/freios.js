'use strict';
const BASE={rv:25, initial:800, q:2.5, speed:7, start:8, free:16, cutoff:22,stroke:10,comp:.35,sv:3};
const fnum=(a,n=1)=>(Math.abs(a)<1e-9?0:a).toFixed(n).replace('.',',');
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const names=['Dianteira esquerda','Traseira esquerda','Traseira direita','Dianteira direita'];
function fraction(p,c){return clamp((p-c.start)/(c.free-c.start),0,1)}
function volume(p,c,n=4){return c.comp*p+n*c.stroke*fraction(p,c)}
function pressure(v,c,n=4){
  let b=c.comp*c.start, top=c.comp*c.free+n*c.stroke;
  if(v<=b)return Math.max(v/c.comp,0);
  if(v>=top)return (v-n*c.stroke)/c.comp;
  return c.start+(v-b)/(c.comp+n*c.stroke/(c.free-c.start))
}
class Rig{
 constructor(c={...BASE},fault='ok'){this.c=c;this.fault=fault;this.reset()}
 reset(){
  this.started=false;this.t=0;this.p=0;this.vol=0;this.pump=false;this.coil=false;this.drive=false;this.power=true;this.pause=false;this.auto=true;
  this.demo=0;this.since=0;this.distance=0;this.test=false;this.qR=0;this.log=[];this.trace=[];this.nextTrace=0;this.total=0;
  this.isolated=names.map((n,i)=>this.fault===String(i));this.n=this.isolated.includes(true)?3:4;this.note('Início em repouso'+(this.n<4?' · ramal '+(Number(this.fault)+1)+' isolado':this.fault==='open'?' · SV1 presa aberta':this.fault==='closed'?' · SV1 presa fechada':''));this.record()
 }
 note(m){this.log.unshift([this.t,m]);this.log.length=Math.min(30,this.log.length);this.total++}
 get open(){return this.fault==='open'||(this.fault!=='closed'&&!this.coil)}
 get x(){return fraction(this.p,this.c)}
 get free(){return this.x>=1-1e-8?this.n:0}
 get qb(){return this.pump?this.c.q:0}
 get qs(){return this.open?this.c.sv*Math.sqrt(Math.max(0,this.p)):0}
 get qr(){return this.p>=this.c.rv-1e-8?Math.max(0,this.qb-this.qs):0}
 get qnet(){return this.qb-this.qs-this.qr}
 get mayDrive(){return this.power&&this.coil&&!this.open&&this.free===4}
 get speed(){return this.drive?this.c.speed:0}
 record(){
  const row=[this.t,this.p,this.qb,this.qs,this.qr,this.open?1:0,this.coil?1:0,this.free,this.speed,this.distance,...this.isolated.map(x=>x?0:this.p),this.vol,this.c.initial-this.vol];
  this.trace.push(row);if(this.trace.length>31000)this.trace.splice(0,1000);this.nextTrace=this.t+.02;
 }
 release(){this.coil=true;this.auto=true;this.pump=this.p<this.c.cutoff-1e-8;this.drive=false;this.test=false;this.note('Pedido de liberação · SV1 energizada')}
 park(){this.drive=false;this.coil=false;this.pump=false;this.auto=true;this.test=false;this.note('Estacionamento · bomba e bobina desligadas')}
 go(){if(this.mayDrive){this.drive=true;this.note('Tração elétrica acionada')}}
 action(a){
  if(a==='reset'){this.reset();return}
  if(a==='pause'){this.pause=!this.pause;return}
  if(a==='demo'){
    if(this.demo){this.demo=0;this.park();return}
    this.reset();this.started=true;this.demo=1;this.note('Demonstração iniciada');return
  }
  if(!this.power&&a!=='cut')return;
  if(a==='drive'&&!this.mayDrive)return;
  this.started=true;this.demo=0;
  if(a==='release')this.release();
  if(a==='drive'){if(this.drive){this.drive=false;this.note('Tração encerrada · pressão mantida')}else this.go()}
  if(a==='park')this.park();
  if(a==='cut'){this.power=!this.power;this.park();this.note(this.power?'Energia restabelecida · aguarda comando':'Corte elétrico · tração gráfica encerrada')}
  if(['pump','coil','relief'].includes(a)){
   this.auto=false;this.test=false;this.drive=false;
   if(a==='pump'){this.pump=!this.pump;this.note('Bomba '+(this.pump?'ligada':'desligada')+' manualmente')}
   if(a==='coil'){this.coil=!this.coil;this.note('Bobina '+(this.coil?'energizada':'desenergizada')+' manualmente')}
   if(a==='relief'){this.coil=true;this.pump=true;this.test=true;this.note('Ensaio de alívio · bomba contínua e bobina energizada')}
  }
  this.record()
 }
 guide(){
  const age=this.t-this.since, next=()=>{++this.demo;this.since=this.t};
  if(this.demo===1&&age>.95){next();this.release()}
  else if(this.demo===2){
   if(this.mayDrive&&(!this.pump||this.qr>0)){next();this.note('Quatro freios livres · sem tração')}
   else if((this.n<4&&(!this.pump||this.qr>0))||(!this.pump&&this.free<4)||(this.qr>0&&this.free<4)||(this.open&&age>1.8&&this.free<4)||age>Math.max(4,volume(this.c.rv,this.c,this.n)*.06/this.c.q+1.5)){
    this.demo=0;this.pump=false;this.note('Demonstração interrompida · condição para tração ausente')
   }
  }
  else if(this.demo===3&&age>.85){next();this.go()}
  else if(this.demo===4&&age>2.4){next();this.drive=false;this.note('Tração encerrada · freios ainda livres')}
  else if(this.demo===5&&age>.7){next();this.park()}
  else if(this.demo===6&&(this.p<1e-7||(!this.open&&age>1))){this.demo=0;this.note(this.p<1e-7?'Fim da demonstração · freios aplicados':'Fim da demonstração · pressão retida')}
 }
 step(dt){
  if(this.pause||!this.started)return;
  const c=this.c;
  while(dt>1e-10){
   let h=Math.min(dt,.002);dt-=h;this.t+=h;if(this.demo)this.guide();
   const prev=this.p,prevFree=this.free,oldRelief=this.qr>0;
   const target=this.auto&&this.pump?Math.min(c.rv,c.cutoff):c.rv;
   // Closed SV1: exact volume balance. Open SV1: implicit discharge via monotone inversion.
   const delivered=this.qb;
   const vin=this.vol+delivered*h/.06;
   if(this.open&&vin>0){
    let lo=0,hi=Math.min(c.rv,pressure(vin,c,this.n));
    for(let j=0;j<26;j++){let mid=(lo+hi)/2;if(volume(mid,c,this.n)+c.sv*Math.sqrt(mid)*h/.06<vin)lo=mid;else hi=mid}
    this.p=(lo+hi)/2;
    if(c.rv-this.p<1e-6)this.p=c.rv;
    if(!this.pump&&this.p<1e-6)this.p=0;
   }else this.p=pressure(vin,c,this.n);
   this.p=clamp(this.p,0,target);
   this.onPower?.((prev+this.p)/2,delivered,h);
   if(this.auto&&this.pump&&this.p>=c.cutoff-1e-7&&c.cutoff<=c.rv){this.pump=false;this.p=c.cutoff;this.note('Corte ilustrativo da bomba · '+fnum(this.p)+' bar')}
   this.vol=volume(this.p,c,this.n);
   if(!this.mayDrive&&this.drive){this.drive=false;this.note('Tração interrompida na simulação')}
   if(!prevFree&&this.free)this.note(this.free+' de 4 freios liberados · '+fnum(c.free)+' bar');
   if(prev>c.start&&this.p<=c.start)this.note('Molas aplicaram os freios no modelo');
   if(!oldRelief&&this.qr>0)this.note('RV3 em alívio · '+fnum(c.rv)+' bar');
   if(prev>0&&this.p===0)this.note('Linha descarregada');
   this.distance+=h*this.speed/3.6;
   if(this.t+1e-9>=this.nextTrace)this.record()
  }
 }
}
if(typeof module!=="undefined")module.exports={Rig,BASE,fraction,volume,pressure};

if(typeof window!=="undefined")window.Brakes={Rig,BASE,fraction,volume,pressure};
