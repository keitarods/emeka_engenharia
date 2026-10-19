import Link from 'next/link';
import { PageHeading } from '@/components/page-heading';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('Atuação em engenharia mecânica e desenvolvimento de produtos', 'Conheça as frentes de atuação da Emeka Engenharia com Matheus Keitaro: projeto mecânico, desenvolvimento de produtos e ferramentas de cálculo.', '/atuacao');
export default function Page() {
  return <div className="page positioning-page"><PageHeading label="EMEKA ENGENHARIA" title="Uma conversa técnica começa pelo seu desafio.">Projeto mecânico, fabricação e tecnologia precisam conversar. Aqui você encontra os temas que podem orientar uma colaboração com Matheus Keitaro.</PageHeading>
    <div className="positioning-grid">
      <section className="positioning-card"><span className="eyebrow">01 / PRODUTO</span><h2>Do requisito ao desenho.</h2><p>Discussão de conceitos, modelagem de componentes, detalhamento e documentação para aproximar a ideia da fabricação.</p><p className="fine">Temas: modelos 3D, desenhos 2D, listas de materiais e processos de fabricação.</p></section>
      <section className="positioning-card"><span className="eyebrow">02 / SISTEMAS MECÂNICOS</span><h2>O conjunto também importa.</h2><p>Análise de desafios envolvendo estruturas, transmissões, hidráulica e pneumática, considerando a integração com outras disciplinas.</p><p className="fine">Temas: requisitos, interfaces, dimensionamento e validação.</p></section>
      <section className="positioning-card"><span className="eyebrow">03 / DADOS E SOFTWARE</span><h2>Mais clareza para decidir.</h2><p>Discussão de ferramentas de cálculo, automação de tarefas e análise de dados aplicadas à rotina de engenharia.</p><Link className="text-link" href="/ferramentas">Experimente as calculadoras →</Link></section>
    </div>
    <section className="professional-overview"><p className="eyebrow">PRIMEIRO CONTATO</p><h2>O que ajuda a entender sua necessidade?</h2><ol className="briefing-list"><li><strong>O problema.</strong> O que precisa funcionar melhor e em qual contexto?</li><li><strong>O ponto de partida.</strong> Você tem uma ideia, um produto existente ou requisitos definidos?</li><li><strong>As restrições.</strong> Informe prazo desejado, materiais e limitações que já conhece.</li></ol><p>Escopo, entregáveis, disponibilidade e condições são alinhados na conversa inicial.</p><Link className="button" href="/contato">Conversar sobre meu projeto ↗</Link></section>
    <section className="audience-card"><h2>Quer conhecer minha experiência?</h2><p>Veja a trajetória, a formação e as responsabilidades assumidas em engenharia, tecnologia e liderança técnica.</p><Link className="text-link" href="/trajetoria">Conhecer Matheus Keitaro →</Link></section>
  </div>;
}
