

/* Signed flow by diagram segment. Positive follows the SVG path order. */
(function(root){'use strict';
const threshold=.02;
function branches(m){const q=m.Q,ca=m.qCylA,cb=m.qCylB;
 return {pump:-q.qPump,P:q.qPump,pToFR:q.qPump-q.qRV,rvIn:q.qRV,rvOut:q.qRV,
 frOut:q.qFR,mpFeed:q.qSupply,frBypass:q.qBypass,svIn:q.qUnload,svOut:q.qUnload,svReturn:q.qUnload+q.qRV,
 sv2Return:q.qReturn,T:q.qReturn,Tmerge:q.qReturn+q.qUnload+q.qRV,Ttank:q.qReturn+q.qUnload+q.qRV+q.qBypass,
 vA:q.qA,vB:q.qB,A:q.qA,Amid:q.qA-ca/2,cap1:ca/2,cap2:ca/2,
 B:q.qB,Bmid:q.qB-cb/2,rod1:cb/2,rod2:cb/2,AccA:m.qAccA,AccB:m.qAccB,
 frInternal:q.qFR,frByInternal:q.qBypass,rvInternal:q.qRV,cbAInternal:q.qA,cbBInternal:q.qB,
 sv1Open:q.closed?0:q.qUnload,sv1Closed:0,
 sv2ExtP:m.cmd==='extend'?q.qSupply:0,sv2ExtT:m.cmd==='extend'?q.qReturn:0,
 sv2RetP:m.cmd==='retract'?q.qSupply:0,sv2RetT:m.cmd==='retract'?q.qReturn:0,
 sv2HoldA:m.cmd==='hold'?-q.qA:0,sv2HoldB:m.cmd==='hold'?-q.qB:0,sv2HoldT:m.cmd==='hold'?q.qReturn:0};
}
function advance(phase,q,dt){if(!Number.isFinite(q)||!Number.isFinite(dt)||dt<=0||Math.abs(q)<threshold)return phase;return phase+Math.sign(q)*Math.min(65,12+Math.abs(q)*4)*dt;}
function activity(m,id){const q=m.Q;return Math.abs(({FR1:Math.max(Math.abs(q.qFR),q.qBypass),SV1:q.qUnload,SV2:Math.max(Math.abs(q.qA),Math.abs(q.qB)),RV1:q.qRV,CB1:q.qA,CB2:q.qB,P31:q.qPump,ACC1:m.qAccB,ACC2:m.qAccA})[id]||0)>=threshold;}
const api={branches,advance,activity,threshold};if(typeof module!=='undefined')module.exports=api;root.HydraulicFlow=api;
})(typeof globalThis!=="undefined"?globalThis:this);
