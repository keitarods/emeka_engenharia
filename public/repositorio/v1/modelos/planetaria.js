/* Emeka Engenharia — cinemática didática, sem verificação de resistência. */
(function(root){'use strict';
const defaults={architecture:'moving',stages:2,zr:72,zs1:24,zs2:20,n1:3,n2:4,module:2,motor:'electric',rpm:174,power:1,torqueZero:50,flow:20,displacement:100,dp:100,etaV:.9,etaM:.9,eta1:.95,eta2:.95,etaGlobal:.9,radius:.5};
function calculate(p){
 for(const k of Object.keys(defaults))if(typeof defaults[k]==='number'&&!Number.isFinite(p[k]))throw Error('Entrada inválida: '+k);
 if(!['moving','fixed'].includes(p.architecture)||!['electric','hydraulic'].includes(p.motor))throw Error('Configuração inválida.');
 if(![1,2].includes(p.stages))throw Error('Use um ou dois estágios.');
 if(p.architecture==='moving'&&p.stages!==2)throw Error('A coroa comum móvel requer os dois estágios.');
 for(const k of ['zr','zs1','zs2','n1','n2'])if(!Number.isInteger(p[k])||p[k]<1||p[k]>300)throw Error('Dentes e quantidades devem ser inteiros positivos até 300.');
 if(p.n1<2||p.n2<2||p.module<=0||p.radius<=0||p.displacement<=0)throw Error('Geometria, raio e deslocamento devem ser positivos; use ao menos dois satélites.');
 for(const k of ['etaV','etaM','eta1','eta2','etaGlobal'])if(p[k]<=0||p[k]>1)throw Error('Eficiências devem estar entre 0 e 1.');
 if(p.power<0||p.flow<0||p.dp<0||p.torqueZero<0)throw Error('Potência, vazão, pressão e torque não podem ser negativos.');
 const zs=[p.zs1,p.zs2],ns=[p.n1,p.n2],zp=zs.map(z=>(p.zr-z)/2);
 for(let j=0;j<p.stages;j++){if(!Number.isInteger(zp[j])||zp[j]<8||zs[j]<8)throw Error('Geometria: Zr = Zs + 2Zp, com pelo menos 8 dentes por engrenagem neste desenho.');if((zs[j]+p.zr)%ns[j])throw Error('Montagem: (Zs + Zr)/N deve ser inteiro.');if((zs[j]+zp[j])*Math.sin(Math.PI/ns[j])<=zp[j]+2)throw Error('Interferência básica entre satélites (incluindo adendo).');}
 const input=p.motor==='electric'?p.rpm:1000*p.flow*p.etaV/p.displacement*Math.sign(p.rpm||1),torque=p.motor==='electric'?(input===0?p.torqueZero:60000*p.power/(2*Math.PI*Math.abs(input))):p.dp*p.displacement*p.etaM/(20*Math.PI);
 let carrier1,carrier2,ring,ratio,output,eta;
 if(p.architecture==='moving'){const a=p.zr/p.zs1,b=p.zr/p.zs2;ratio=-(a+(1+a)*b);ring=input/ratio;carrier1=-b*ring;carrier2=0;output=ring;eta=p.etaGlobal;}
 else{const i1=1+p.zr/p.zs1,i2=1+p.zr/p.zs2;carrier1=input/i1;carrier2=p.stages===2?carrier1/i2:0;ring=0;ratio=i1*(p.stages===2?i2:1);output=p.stages===2?carrier2:carrier1;eta=p.eta1*(p.stages===2?p.eta2:1);}
 const spin1=carrier1-p.zs1/zp[0]*(input-carrier1),spin2=carrier2-p.zs2/zp[1]*(carrier1-carrier2),outTorque=torque*Math.abs(ratio)*eta,pin=torque*Math.abs(input)*2*Math.PI/60000,pout=outTorque*Math.abs(output)*2*Math.PI/60000;
 if(![input,torque,carrier1,carrier2,ring,ratio,output,eta,outTorque,pin,pout,outTorque/p.radius,output*2*Math.PI*p.radius/60].every(Number.isFinite))throw Error('Entradas excedem o domínio numérico do estudo.');
 return {input,torque,carrier1,carrier2,ring,ratio,output,spin1,spin2,zp,outTorque,pin,pout,loss:pin-pout,stage1Power:pin*p.eta1,force:outTorque/p.radius,velocity:output*2*Math.PI*p.radius/60,hydraulicPower:p.dp*p.flow/600};
}
const api={defaults,calculate};if(typeof module!=='undefined')module.exports=api;root.Planetary=api;
})(typeof globalThis!=='undefined'?globalThis:this);
