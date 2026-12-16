

/* Advance estimate using the same dynamic model as the live schematic. */
(function(root){'use strict';
const H=typeof module!=='undefined'?require('./engine.js'):root.Hydraulic;
class AdvanceTrial{
 constructor(params,from,to){
  const p={...H.defaults,...params};
  if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to>p.stroke||to<=from)throw Error('Use 0 ≤ partida < chegada ≤ curso do cilindro.');
  this.from=from;this.to=to;this.model=new H.Model({...p,x0:from});
  this.model.command('extend');this.model.travel.target=to/1000;
  this.volume=this.model.A*(to-from); // m² × mm = L, for both cylinders
  this.refFlow=Math.min(p.qFR,H.pumpFlow(p,50));
  this.ideal=this.refFlow>0?60*this.volume/this.refFlow:null;
  this.limit=this.ideal===null?600:Math.min(600,Math.max(30,3*this.ideal+10));
  this.status='running';this.reason='';this.time=null;this.initialOilA=this.model.accA.oil;
  this.pumpLiters=0;this.priorityLiters=0;this.qMin=Infinity;this.qMax=0;this.pMax=0;this.below50=false;this.stallFor=0;
  if(this.refFlow<=0){this.status='blocked';this.reason=p.qFR<=0?'FR1 ajustada em zero: sem alimentação prioritária.':'Vazão da bomba igual a zero.';}
 }
 advance(seconds=1){
  const m=this.model,end=Math.min(this.limit,m.t+seconds);
  while(this.status==='running'&&m.t<end-1e-10){
   const dt=Math.min(.01,end-m.t),q=m.Q,t0=m.t;
   m.step(dt);
   const used=m.travel.status==='completed'?Math.max(0,m.travel.elapsed-t0):m.t-t0;
   this.pumpLiters+=q.qPump*used/60;this.priorityLiters+=q.qSupply*used/60;
   this.qMin=Math.min(this.qMin,q.qPump);this.qMax=Math.max(this.qMax,q.qPump);this.pMax=Math.max(this.pMax,q.pP,m.Q.pP);
   this.below50=this.below50||(m.p.pumpMode==='curvaExemplo'&&q.pP<50);
   if(m.fault){this.status='fault';this.reason=m.fault;}
   else if(m.travel.status==='completed'){this.status='completed';this.time=m.travel.elapsed;}
   else if(Math.abs(m.v)<.00001&&Math.abs(m.Q.qSupply)<.005&&m.Q.qRV>m.Q.qPump*.95){
    this.stallFor+=dt;if(this.stallFor>=3){this.status='blocked';this.reason='Sem avanço com a bomba no alívio: reveja carga, pressões e ajustes dos contrabalanços.';}
   }else this.stallFor=0;
   if(this.status==='running'&&m.t>=this.limit-1e-8){this.status='timeout';this.reason='O alvo não foi atingido dentro de '+Math.round(this.limit)+' s simulados.';}
  }
  return this.status!=='running';
 }
 result(){const m=this.model;return {status:this.status,reason:this.reason,time:this.time,ideal:this.ideal,from:this.from,to:this.to,volume:this.volume,refFlow:this.refFlow,elapsed:m.t,qMin:Number.isFinite(this.qMin)?this.qMin:0,qMax:this.qMax,qAverage:m.t?this.pumpLiters*60/(this.time??m.t):0,priorityAverage:m.t?this.priorityLiters*60/(this.time??m.t):0,pMax:this.pMax,below50:this.below50,oilDeltaA:m.accA.oil-this.initialOilA,barTravel:(this.to-this.from)*m.p.ratio};}
}
const api={AdvanceTrial};if(typeof module!=='undefined')module.exports=api;root.HydraulicTiming=api;
})(typeof globalThis!=="undefined"?globalThis:this);
