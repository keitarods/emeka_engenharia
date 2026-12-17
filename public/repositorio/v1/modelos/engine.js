/* Modelo genérico de bancada */
/* Emeka — reduced lumped hydraulic model, SI mechanics; bar, L, s for fluids. */
(function(root){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ATM=1.01325,G=9.80665;
const defaults={bore:50.8,rod:31.75,stroke:380,closed:535,mass:200,ratio:4,x0:190,pB0:20,pumpMode:'manual',qPump:6,qFR:4,relief:180,cbA:100,cbB:100,volA:1,preA:25,volB:1,preB:10,n:1.4,beta:7000,lineA:.4,lineB:.4,damping:3500,tankCapacity:5,tankStart:4,pT:2,impulse:1000,impulseDuration:.15,pressureLimit:250,enabledA:true,enabledB:true};
const pumpExample={id:'curvaExemplo',label:'Bomba ilustrativa · 24 V · 2,5 cm³ · dupla ação',voltage:24,displacement:2.5,maxPressure:200,tank:14,points:[[50,8],[200,6.5]],};
// The two illustrative flow points are interpolated in gauge pressure P.
// Below 50 bar, 8 L/min is a stated assumption, not a measured curve.
function pumpFlow(p,pressure){return p.pumpMode==='curvaExemplo'?8-.01*(clamp(pressure,50,200)-50):p.qPump;}
function validate(p){const e=[];for(const k of Object.keys(defaults)){if(typeof defaults[k]==='number'&&!Number.isFinite(p[k]))e.push('Valor inválido: '+k);}
if(!['manual','curvaExemplo'].includes(p.pumpMode??'manual'))e.push('Selecione um perfil de bomba válido.');
if(p.pumpMode==='curvaExemplo'&&p.relief+p.pT>200)e.push('Bomba: alívio RV1 + contrapressão deve ser no máximo 200 bar.');
if(!(p.bore>=10&&p.bore<=150))e.push('Diâmetro do pistão: 10 a 150 mm.');
if(!(p.rod>0&&p.rod<p.bore))e.push('A haste deve ser menor que o pistão e maior que zero.');
if(!(p.stroke>0&&p.stroke<=1500))e.push('Curso: maior que zero e até 1500 mm.');
if(!(p.x0>=0&&p.x0<=p.stroke))e.push('Posição inicial fora do curso.');
if(!(p.closed>0&&p.mass>0&&p.ratio>=.2&&p.ratio<=12))e.push('Comprimento, massa ou razão mecânica inválidos.');
for(const k of ['volA','volB'])if(!(p[k]>=.05&&p[k]<=20))e.push('Volume de acumulador: 0,05 a 20 L.');
for(const k of ['preA','preB'])if(!(p[k]>=0&&p[k]<=200))e.push('Pré-carga: 0 a 200 bar.');
if(!(p.n>=1&&p.n<=1.4))e.push('Expoente do gás: 1 a 1,4.');
for(const k of ['qPump','qFR'])if(!(p[k]>=0&&p[k]<=30))e.push('Vazão: 0 a 30 L/min.');
for(const k of ['cbA','cbB'])if(!(p[k]>=5&&p[k]<=250))e.push('Ajuste do contrabalanço: 5 a 250 bar.');
if(!(p.relief>=5&&p.relief<=200))e.push('Alívio RV1: 5 a 200 bar neste estudo (SV1 nominal 207 bar).');
if(!(p.pB0>=0&&p.pB0<=p.pressureLimit&&p.pT>=0&&p.pT<=10))e.push('Pressão inicial B ou contrapressão inválida.');
if(!(p.beta>=500&&p.beta<=20000&&p.lineA>=.05&&p.lineB>=.05))e.push('Volume de linha ou módulo volumétrico inválido.');
if(!(p.damping>=0&&p.damping<=100000))e.push('Amortecimento: 0 a 100.000 N·s/m.');
if(!(p.tankCapacity>0&&p.tankStart>0&&p.tankStart<p.tankCapacity))e.push('O óleo inicial deve ser maior que zero e menor que a capacidade do tanque.');
if(!(p.impulse>=0&&p.impulse<=10000&&p.impulseDuration>=.02&&p.impulseDuration<=2))e.push('Pulso: 0 a 10.000 N e duração de 0,02 a 2 s.');
if(!(p.pressureLimit>=20&&p.pressureLimit<=350))e.push('Limite do ensaio: 20 a 350 bar.');return [...new Set(e)];}
class Model{
constructor(params={}){this.p={...defaults,...params};const errors=validate(this.p);if(errors.length)throw Error(errors.join('\n'));const p=this.p;
this.A=2*Math.PI*(p.bore/1000)**2/4;this.B=2*Math.PI*((p.bore/1000)**2-(p.rod/1000)**2)/4;this.stroke=p.stroke/1000;this.F=p.mass*G*p.ratio;this.massEq=p.mass*p.ratio*p.ratio;
this.t=0;this.x=p.x0/1000;this.v=0;this.pB=p.pB0;this.pA=(this.F/1e5+this.B*this.pB)/this.A;
this.pA0=this.pA;this.WA=this.inventory('A',this.pA,this.x);this.WB=this.inventory('B',this.pB,this.x);this.W0=this.WA+this.WB;
this.travel=null;this._pumpEstimate=8;this.cmd='hold';this.pump=false;this.svMode='auto';this.fault='';this.pulseUntil=-1;this.pulseStart=-1;this.peakA=this.pA;this.peakB=this.pB;this.minX=this.x;this.maxX=this.x;this.endHits=0;this.Q={};this.qAccA=0;this.qAccB=0;this.history=[];this.sampleAt=0;this.update();this.record();}
acc(side,p){const cfg=this.p,V=cfg['vol'+side],p0=cfg['pre'+side],enabled=cfg['enabled'+side];if(!enabled)return {gas:V,oil:0,C:0,active:false,gasPressure:p0,gasPressureAbs:p0+ATM};if(p<=p0)return {gas:V,oil:0,C:0,active:false,gasPressure:p0,gasPressureAbs:p0+ATM};const gas=V*Math.pow((p0+ATM)/(p+ATM),1/cfg.n);return {gas,oil:V-gas,C:gas/(cfg.n*(p+ATM)),active:true,gasPressure:p,gasPressureAbs:p+ATM};}
geom(side,x){return this.p['line'+side]+1000*(side==='A'?this.A*x:this.B*(this.stroke-x));}
inventory(side,p,x){return this.geom(side,x)*(1+p/this.p.beta)+this.acc(side,p).oil;}
pressure(side,W,x){const geom=this.geom(side,x),cfg=this.p,p0=cfg['pre'+side];if(W<=geom*(1+p0/cfg.beta)||!cfg['enabled'+side])return (W/geom-1)*cfg.beta;
let lo=p0,hi=Math.max(cfg.pressureLimit*2,500);while(this.inventory(side,hi,x)<W&&hi<20000)hi*=2;
for(let i=0;i<25;i++){const mid=(lo+hi)/2;if(this.inventory(side,mid,x)>W)hi=mid;else lo=mid;}return (lo+hi)/2;}
compliance(side,p,x){return this.geom(side,x)/this.p.beta+this.acc(side,p).C;}
cb(pc,pv,pilot,set){if(pv>pc+.3)return 9*Math.sqrt(pv-pc-.3);const opening=clamp((pc+3*pilot-4*pv-set)/8,0,1);return -4*Math.sqrt(Math.max(pc-pv,0))*opening;}
// A positive q crosses V -> C. The directional port can feed or receive oil.
through(pc,upstream,pilot,set){
 const eq=1/Math.sqrt(1/81+1/100);
 if(upstream>pc+.3){const q=eq*Math.sqrt(upstream-pc-.3);return {q,pv:upstream-(q/10)**2};}
 if(pc<=upstream||pc+3*pilot-4*upstream<=set)return {q:0,pv:upstream};
 let lo=0,hi=4*Math.sqrt(pc-upstream);
 for(let i=0;i<26;i++){const out=(lo+hi)/2,pv=upstream+(out/10)**2;if(-this.cb(pc,pv,pilot,set)>out)lo=out;else hi=out;}
 const out=(lo+hi)/2;return {q:-out,pv:upstream+(out/10)**2};
}
branches(mp,closed){
 const p=this.p,pt=p.pT,upA=this.cmd==='extend'?mp:pt,upB=this.cmd==='retract'?mp:pt;
 let a={q:0,pv:upA},b={q:0,pv:upB};
 for(let i=0;i<64;i++){const oldA=a.pv,oldB=b.pv;a=this.through(this.pA,upA,b.pv,p.cbA);b=this.through(this.pB,upB,a.pv,p.cbB);if(Math.max(Math.abs(a.pv-oldA),Math.abs(b.pv-oldB))<1e-8)break;}
 const qSupply=this.cmd==='extend'?a.q:this.cmd==='retract'?b.q:0;
 const qReturn=this.cmd==='hold'?-a.q-b.q:this.cmd==='extend'?-b.q:-a.q;
 const qUnload=closed?0:10*Math.sqrt(Math.max(mp-pt,0));
 return {qA:a.q,qB:b.q,pvA:a.pv,pvB:b.pv,qSupply,qReturn,qUnload,demand:qSupply+qUnload};
}
network(){
 if(!this.pump||this.fault)return this.networkAtFlow(0);
 if(this.p.pumpMode!=='curvaExemplo')return this.networkAtFlow(this.p.qPump);
 let rate=this._pumpEstimate,result;
 for(let i=0;i<12;i++){
  result=this.networkAtFlow(rate);const desired=pumpFlow(this.p,result.pP);
  if(Math.abs(rate-desired)<1e-8){this._pumpEstimate=rate;return result;}
  rate=desired;
 }
 // Bracketed fallback for unusually sensitive user configurations.
 let lo=6.5,hi=8;
 for(let i=0;i<28;i++){rate=(lo+hi)/2;result=this.networkAtFlow(rate);if(rate>pumpFlow(this.p,result.pP))hi=rate;else lo=rate;}
 this._pumpEstimate=rate;return result;
}
networkAtFlow(pump){
 const p=this.p,pt=p.pT,qt=Math.min(pump,p.qFR),cap=pt+p.relief;
 const closed=this.svMode==='closed'||(this.svMode==='auto'&&this.cmd!=='hold');
 const finish=(mp,pp,reg,bypass,relief,b)=>({...b,pMP:mp,pP:pp,qFR:reg,qBypass:bypass,qRV:relief,qPump:pump,qFRset:qt,closed});
 if(p.qFR===0){
 // Fully closed priority adjustment; source flow uses FR1's bypass. MP remains isolated except via SV1/SV2.
 let lo=pt,hi=Math.max(cap,this.pA,this.pB)+10,mp=pt,b=this.branches(pt,closed);
 if(Math.abs(b.demand)>1e-9)for(let i=0;i<48;i++){mp=(lo+hi)/2;b=this.branches(mp,closed);if(Math.abs(b.demand)<1e-9)break;if(b.demand<0)lo=mp;else hi=mp;}
 return finish(mp,pump>0?pt+Math.min(5,p.relief):pt,0,pump,0,b);
 }
 if(this.cmd==='hold'){
   if(!pump)return finish(pt,pt,0,0,0,this.branches(pt,closed));
   if(closed)return finish(cap,cap,0,0,pump,this.branches(cap,closed));
   const mp=pt+(qt/10)**2,pp=mp+5*(qt/p.qFR)**2;
   if(pp<=cap)return finish(mp,pp,qt,pump-qt,0,this.branches(mp,closed));
 }
 // Most automatic movements are ordinary free-check inflow: solve the pressure budget explicitly.
 if(this.cmd!=='hold'&&closed&&pump>0&&qt>0){
   const pc=this.cmd==='extend'?this.pA:this.pB;
   const q=Math.min(qt,Math.sqrt(Math.max(0,cap-pc-.3)/(1/81+1/100+5/p.qFR**2)));
   const mp=q>0?pc+.3+(q/9)**2+(q/10)**2:cap;
   const b=this.branches(mp,closed);
   if(b.demand>=-1e-8){const limited=q<qt-1e-7;return finish(mp,limited?cap:mp+5*(q/p.qFR)**2,b.demand,limited?0:pump-b.demand,limited?pump-b.demand:0,b);}
 }
 // Manual SV1-open and pump-off cases keep the selected SV2 routing; they do not silently become neutral.
 // Solve the supply junction, including the SV1 unloading branch and reverse flow through FR1.
 const evaluate=mp=>{const b=this.branches(mp,closed),q=b.demand;const dp=q>=0?(p.qFR>0?5*(q/p.qFR)**2:0):-(.3+(q/9)**2);return {b,pp:mp+dp};};
 let low=pt,high=Math.max(cap+20,this.pA,this.pB)+50;
 const atTank=evaluate(pt);if(Math.abs(atTank.b.demand-qt)<1e-10)return finish(pt,pump?Math.max(pt,atTank.pp):pt,qt,pump-qt,0,atTank.b);
 for(let i=0;i<48;i++){const mid=(low+high)/2;if(evaluate(mid).b.demand<qt)low=mid;else high=mid;}
 let mp=(low+high)/2,r=evaluate(mp);
 if(r.pp<=cap+1e-8){const q=r.b.demand;return finish(mp,Math.max(pt,r.pp),q,Math.max(0,pump-q),0,r.b);}
 low=pt;high=Math.max(cap+20,this.pA,this.pB)+50;
 for(let i=0;i<48;i++){const mid=(low+high)/2;if(evaluate(mid).pp<cap)low=mid;else high=mid;}
 mp=(low+high)/2;r=evaluate(mp);return finish(mp,cap,r.b.demand,0,Math.max(0,pump-r.b.demand),r.b);
}
update(){this.Q=this.network();this.tank=this.p.tankStart+this.W0-this.WA-this.WB;this.accA=this.acc('A',this.pA);this.accB=this.acc('B',this.pB);const ca=this.compliance('A',this.pA,this.x),cb=this.compliance('B',this.pB,this.x);this.k=1e8*(this.A*this.A/ca+this.B*this.B/cb);this.hz=Math.sqrt(this.k/this.massEq)/(2*Math.PI);this.zeta=this.p.damping/(2*Math.sqrt(this.massEq*this.k));
const dpA=(this.Q.qA/60-1000*this.A*this.v*(1+this.pA/this.p.beta))/ca;
const dpB=(this.Q.qB/60+1000*this.B*this.v*(1+this.pB/this.p.beta))/cb;
this.qAccA=this.accA.C*dpA*60;this.qAccB=this.accB.C*dpB*60;
// Dead line compliance is assigned to each cylinder branch in this lumped model.
this.qCylA=this.Q.qA-this.qAccA;this.qCylB=this.Q.qB-this.qAccB;
}
command(cmd){
 if(!['hold','extend','retract'].includes(cmd))return;
 if(this.travel?.status==='running'&&(cmd==='hold'||cmd!==this.cmd)){this.travel.status='interrupted';this.travel.elapsed=this.t-this.travel.started;}
 if(cmd!=='hold'&&(cmd!==this.cmd||!this.travel||this.travel.status!=='running')){
  const target=cmd==='extend'?this.stroke:0;
  this.travel={direction:cmd,from:this.x,target,started:this.t,elapsed:0,status:Math.abs(target-this.x)<1e-9?'completed':'running'};
 }
 this.cmd=cmd;if(cmd!=='hold')this.pump=true;this.update();
}
impulse(){if(this.fault)return false;this.pulseStart=this.t;this.pulseUntil=this.t+this.p.impulseDuration;return true;}
external(){if(this.t>=this.pulseStart&&this.t<this.pulseUntil)return this.p.impulse*this.p.ratio*Math.sin(Math.PI*(this.t-this.pulseStart)/this.p.impulseDuration);return 0;}
step(dt){if(this.fault||!Number.isFinite(dt)||dt<=0)return;const n=Math.max(1,Math.ceil(dt/.001)),h=dt/n;for(let i=0;i<n;i++){if(this.fault)break;
const q=this.network();
this.onPower?.(q.pP,q.qPump,h);
const Fhyd=(this.A*this.pA-this.B*this.pB)*1e5,Fext=this.external();this.v+=(Fhyd-this.F-Fext-this.p.damping*this.v)/this.massEq*h;
const beforeX=this.x,next=this.x+this.v*h;if(next<0||next>this.stroke){if(Math.abs(this.v)>.01)this.endHits++;this.x=clamp(next,0,this.stroke);this.v=0;}else this.x=next;
this.WA+=q.qA/60*h;this.WB+=q.qB/60*h;this.pA=this.pressure('A',this.WA,this.x);this.pB=this.pressure('B',this.WB,this.x);

const tr=this.travel;
if(tr?.status==='running'){
 const reached=tr.direction==='extend'?this.x>=tr.target:this.x<=tr.target;
 if(reached){const fraction=next===beforeX?0:clamp((tr.target-beforeX)/(next-beforeX),0,1);tr.elapsed=this.t-tr.started+h*fraction;tr.status='completed';}
 else tr.elapsed=this.t-tr.started+h;
}
this.t+=h;this.peakA=Math.max(this.peakA,this.pA);this.peakB=Math.max(this.peakB,this.pB);this.minX=Math.min(this.minX,this.x);this.maxX=Math.max(this.maxX,this.x);
const tank=this.p.tankStart+this.W0-this.WA-this.WB;
if(![this.x,this.v,this.pA,this.pB].every(Number.isFinite))this.fault='Integração inválida. Reinicie com outros parâmetros.';
else if(Math.max(this.pA,this.pB)>this.p.pressureLimit)this.fault='Pressão de câmara acima do limite de ensaio. RV1 não limita diretamente a carga isolada pelos contrabalanços.';
else if(Math.min(this.pA,this.pB)<-.5)this.fault='Depressão na câmara: possível cavitação. O modelo monofásico foi interrompido.';
else if(tank<.1)this.fault='Óleo insuficiente no tanque. Ensaio interrompido antes de modelar entrada de ar.';
else if(tank>this.p.tankCapacity)this.fault='Retorno excedeu a capacidade do tanque. Reveja o enchimento inicial.';
if(this.fault&&this.travel?.status==='running')this.travel.status='fault';
}
this.update();if(this.t>=this.sampleAt){this.record();this.sampleAt=this.t+.05;}}
record(){this.history.push({t:this.t,x:this.x*1000,v:this.v*1000,pA:this.pA,pB:this.pB,pP:this.Q.pP||0,qPump:this.Q.qPump||0,qFR:this.Q.qFR||0,travelTime:this.travel?.elapsed??null,qA:this.Q.qA||0,qB:this.Q.qB||0,qAccA:this.qAccA,qAccB:this.qAccB,qRV:this.Q.qRV||0,tank:this.tank,oilA:this.accA?.oil||0,oilB:this.accB?.oil||0,cmd:this.cmd});if(this.history.length>24000)this.history.shift();}
}
const api={Model,defaults,validate,ATM,pumpExample,pumpFlow};if(typeof module!=='undefined')module.exports=api;root.Hydraulic=api;
})(typeof globalThis!=="undefined"?globalThis:this);
