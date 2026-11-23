import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { PageHeading } from '@/components/page-heading';
import { ToolCatalog } from '@/components/tool-catalog';
export default function Tools() {
  return <div className="page"><PageHeading label="FERRAMENTAS ABERTAS" title="Calculadoras de engenharia.">Utilitários de engenharia, termodinâmica, mecânica dos fluidos, transmissão e usinagem. Todos disponíveis sem cadastro nesta fase.</PageHeading><Link className="tool-row" href="/ferramentas/modelador"><span className="tool-number">CAD + CAE</span><div><span className="eyebrow">EMEKA MODELADOR</span><h2>Da ideia à análise.</h2><p>Conheça o software de desenho, modelagem e análise de engenharia.</p></div><span aria-hidden="true">↗</span></Link><ToolCatalog/><section className="note"><h2>Como usar as calculadoras</h2><p>Escolha a grandeza, confira as unidades e consulte as hipóteses de cada cálculo. Os resultados apoiam estimativas e comparações; a aplicação em um projeto exige verificar materiais, cargas e condições reais.</p></section></div>;
}

export const metadata = pageMetadata("Calculadoras e ferramentas de engenharia", "Calculadoras de termodinâmica, perda de carga, massa, torque, transmissões e usinagem. Fórmulas, unidades e referências técnicas.", "/ferramentas");
