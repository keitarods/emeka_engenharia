// kW × segundos / 3,6 = Wh. O relógio usado é sempre o do modelo.
const Energy = {
  pump(bar, litres) { return Math.max(0, bar) * litres / 600 / .75; },
  air(bar, fad) { return fad * Math.log1p(Math.max(0, bar)) / 600 / .60; },
  drive(m, hydraulic) { return hydraulic ? m.hydraulicPower / .75 : m.pin / .90; },
  render(label, kw, wh, seconds, note) {
    const panel = document.getElementById('energy');
    if (!panel.dataset.ready) {
      panel.innerHTML = '<strong></strong><span>Potência agora<b></b></span><span>Energia acumulada<b></b></span><span>Média do ensaio<b></b></span><small></small>';
      panel.dataset.ready = '1';
    }
    const values = [label, fmt(kw*1000,1)+' W', wh<1000 ? fmt(wh,4)+' Wh' : fmt(wh/1000,3)+' kWh',
      seconds>0 ? fmt(wh*3600/seconds,1)+' W' : '—', note];
    panel.querySelectorAll('strong,b,small').forEach((node,i)=>{
      if(node.textContent!==values[i]) node.textContent=values[i];
    });
  }
};
if(typeof module!=='undefined') module.exports=Energy;
