import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ModeladorVideo } from '@/components/modelador-video';
import { pageMetadata, serializeJsonLd, siteOrigin } from '@/lib/seo';

const applicationUrl = 'https://cadcae.emekaengenharia.com.br/';
const title = 'Emeka Modelador: software CAD e CAE para engenharia';
const description = 'Conheça o Emeka Modelador: desenho, modelagem CAD e análise CAE em um só software. Veja a apresentação e explore sua próxima ideia de engenharia.';
const socialImage = '/ferramentas/modelador/opengraph-image';
const baseMetadata = pageMetadata(title, description, '/ferramentas/modelador', socialImage);
export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: title },
  openGraph: { ...baseMetadata.openGraph, title, images: [{ url: socialImage, width: 1200, height: 630, alt: 'Emeka Modelador — da ideia à análise, CAD e CAE' }] },
  twitter: { card: 'summary_large_image', title, description, images: [socialImage] },
};

const questions = [
  ['O que é o Emeka Modelador?', 'É o software da Emeka que contempla CAD e CAE, reunindo desenho, modelagem e análise de engenharia. Conheça a apresentação em vídeo e acesse o aplicativo para explorar a ferramenta.'],
  ['Qual é a diferença entre CAD e CAE?', 'CAD é o desenho assistido por computador, voltado à representação e à modelagem da geometria. CAE é a engenharia assistida por computador, voltada à análise do comportamento de uma solução. São perspectivas complementares de um projeto.'],
  ['Para quem é esta ferramenta?', 'Para quem quer explorar desenho, modelagem e análise no contexto da engenharia: profissionais, estudantes e pessoas desenvolvendo suas ideias de projeto.'],
  ['Como conhecer o aplicativo?', 'Clique em “Conhecer a ferramenta” para acessar o Emeka Modelador em cadcae.emekaengenharia.com.br. É nesse endereço que você poderá explorar os recursos disponíveis no aplicativo.'],
];

function LaunchButton() {
  return <a className="button modelador-cta" href={applicationUrl}>Conhecer a ferramenta <span aria-hidden="true">↗</span></a>;
}

function ProcessImage({ stage, alt }: { stage: 'cad' | 'cae' | 'cam'; alt: string }) {
  return <div className="modelador-process-image">
    <Image src={`/images/${stage}-transparent.png`} alt={alt} width={1672} height={941} sizes="(max-width: 760px) 88vw, 30vw" />
  </div>;
}

export default function Modelador() {
  const origin = siteOrigin();
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'WebPage', name: title, description,
    ...(origin ? { url: `${origin}/ferramentas/modelador` } : {}),
    inLanguage: 'pt-BR', about: { '@type': 'SoftwareApplication', name: 'Emeka Modelador', applicationCategory: 'DesignApplication', url: applicationUrl, description },
  };
  return <div className="modelador">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
    <section className="modelador-hero" aria-labelledby="modelador-title"><ModeladorVideo>
      <div className="modelador-wrap">
        <nav className="modelador-breadcrumb" aria-label="Caminho da página"><Link href="/">Início</Link><span aria-hidden="true">/</span><Link href="/ferramentas">Ferramentas</Link><span aria-hidden="true">/</span><span aria-current="page">Emeka Modelador</span></nav>
        <div className="modelador-hero-grid"><div>
          <p className="eyebrow"><span className="modelador-dot" /> EMEKA MODELADOR · SOFTWARE CAD + CAE</p>
          <h1 id="modelador-title">Sua ideia tem forma.<br /><em>E muito além dela.</em></h1>
          <p className="modelador-lead">Do desenho à análise de engenharia. Explore CAD e CAE em um só software e dê o próximo passo no seu projeto com o Emeka Modelador.</p>
          <div className="hero-actions"><LaunchButton /><a className="modelador-secondary" href="#demonstracao">Conheça a proposta <span aria-hidden="true">↓</span></a></div>
          <p className="modelador-microcopy">DESENHO &nbsp; / &nbsp; MODELAGEM &nbsp; / &nbsp; ANÁLISE</p>
        </div></div>
      </div>
    </ModeladorVideo></section>

    <nav className="modelador-section-nav" aria-label="Explore o Modelador"><div className="modelador-wrap"><span>EXPLORE O MODELADOR</span><a href="#demonstracao">01. A proposta</a><a href="#possibilidades">02. CAD, CAE e CAM</a><a href="#duvidas">03. Suas dúvidas</a></div></nav>

    <section className="modelador-demo" id="demonstracao" aria-labelledby="demo-title"><div className="modelador-wrap">
      <div className="modelador-section-heading"><div><p className="eyebrow">VEJA ANTES DE EXPLORAR</p><h2 id="demo-title">Uma ideia do que<br /><em>vem pela frente.</em></h2></div><p>O próximo passo fica mais claro quando você vê. Acompanhe a apresentação do Emeka Modelador e descubra uma nova perspectiva para o seu projeto.</p></div>
      <div className="modelador-demo-bottom"><p>Já imaginou sua próxima ideia aqui?</p><a href={applicationUrl}>Explorar o Emeka Modelador <span aria-hidden="true">↗</span></a></div>
    </div></section>

    <section className="modelador-capabilities modelador-wrap" id="possibilidades" aria-labelledby="possibilities-title">
      <p className="eyebrow">DA IDEIA À FABRICAÇÃO</p><div className="modelador-section-heading"><h2 id="possibilities-title">Projetar. Analisar.<br />Preparar para fabricar.</h2><p>Conheça o papel de CAD, CAE e CAM no caminho entre a ideia, a análise e a fabricação de uma peça.</p></div>
      <div className="modelador-capability-grid">
        <article className="modelador-capability modelador-cad"><div className="modelador-card-top"><span>01 / CRIAR</span><span aria-hidden="true">↗</span></div><h3>CAD<span>Dê forma à sua ideia.</span></h3><p>Desenho e modelagem para representar a geometria do seu projeto. O ponto de partida para transformar uma intenção em algo que você pode visualizar.</p><ProcessImage stage="cad" alt="CAD: peça metálica com seu desenho geométrico." /><p className="modelador-card-foot">DESENHO ASSISTIDO POR COMPUTADOR</p></article>
        <article className="modelador-capability modelador-cae"><div className="modelador-card-top"><span>02 / INVESTIGAR</span><span aria-hidden="true">↗</span></div><h3>CAE<span>Enxergue além da forma.</span></h3><p>Análise de engenharia para investigar o comportamento da solução. Uma perspectiva complementar à geometria para aprofundar o entendimento do projeto.</p><ProcessImage stage="cae" alt="CAE: peça com malha de elementos e mapa de cores de análise." /><p className="modelador-card-foot">ENGENHARIA ASSISTIDA POR COMPUTADOR</p></article>
        <article className="modelador-capability modelador-cam"><div className="modelador-card-top"><span>03 / FABRICAR</span><span aria-hidden="true">↗</span></div><h3>CAM<span>Da forma à fabricação.</span></h3><p>Na fabricação assistida por computador, a geometria orienta o planejamento da usinagem e dos percursos da ferramenta. É a etapa que aproxima o modelo da produção.</p><ProcessImage stage="cam" alt="CAM: ferramenta de usinagem sobre a peça, com percursos destacados em laranja." /><p className="modelador-card-foot">FABRICAÇÃO ASSISTIDA POR COMPUTADOR</p></article>
      </div><p className="modelador-illustration-note">Ilustrações do fluxo CAD, CAE e CAM, da modelagem ao planejamento da fabricação.</p>
    </section>

    <section className="modelador-journey"><div className="modelador-wrap modelador-journey-grid"><div><p className="eyebrow">SEU PRÓXIMO PASSO</p><h2>O que você<br />quer explorar?</h2><p>Comece pela pergunta que move o seu projeto.</p><LaunchButton /></div><ol className="modelador-questions">
      <li><span>01</span><div><h3>“Como dar forma à minha ideia?”</h3><p>Conheça o ambiente CAD e explore a representação geométrica do projeto.</p></div></li>
      <li><span>02</span><div><h3>“O que existe além do desenho?”</h3><p>Descubra a frente CAE e amplie o olhar sobre a análise de engenharia.</p></div></li>
      <li><span>03</span><div><h3>“Por onde eu começo?”</h3><p>Acesse o Emeka Modelador e conheça os recursos disponíveis para a sua próxima etapa.</p></div></li>
    </ol></div></section>

    <section className="modelador-faq modelador-wrap" id="duvidas" aria-labelledby="faq-title"><div><p className="eyebrow">ANTES DE COMEÇAR</p><h2 id="faq-title">Curiosidade é<br />um bom começo.</h2><p>Entenda a proposta e dê o próximo passo.</p></div><div>{questions.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>

    <section className="modelador-closing"><div className="modelador-wrap"><p className="eyebrow">EMEKA MODELADOR</p><h2>Da próxima ideia<br /><em>ao próximo projeto.</em></h2><p>Conheça o software que reúne CAD e CAE.<br />O que você vai explorar primeiro?</p><LaunchButton /><span className="modelador-closing-note">CAD + CAE · EMEKA ENGENHARIA</span></div></section>
  </div>;
}
