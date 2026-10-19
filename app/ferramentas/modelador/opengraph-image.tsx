import { ImageResponse } from 'next/og';

export const alt = 'Emeka Modelador: software CAD e CAE para engenharia';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#102f35', color: '#f8f5ed', padding: '70px 80px' }}>
    <div style={{ display: 'flex', fontSize: 24, letterSpacing: 5, color: '#ffb28c' }}>EMEKA MODELADOR</div>
    <div style={{ display: 'flex', flexDirection: 'column', fontSize: 76, lineHeight: 1.06 }}><span>Da ideia à forma.</span><span style={{ color: '#ffb28c' }}>Da forma à análise.</span></div>
    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #668086', paddingTop: 28, fontSize: 25 }}><span>CAD + CAE</span><span>Emeka Engenharia</span></div>
  </div>, size);
}
