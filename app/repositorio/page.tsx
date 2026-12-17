import { RepositoryCatalog } from '@/components/repositorio/catalog';
import { pageMetadata, serializeJsonLd, siteOrigin } from '@/lib/seo';
import { projects } from '@/lib/repositorio/content';
const title = 'Simuladores de engenharia mecânica | Emeka Engenharia';
const description = 'Simule suspensão pneumática, freios hidráulicos, transmissão planetária e levante de barra. Explore circuitos, fórmulas e consumo de energia sem cadastro.';
const base = pageMetadata(title, description, '/repositorio', '/repositorio/v1/Planetaria_3D.webp');
export const metadata = {...base, title: {absolute:title}, openGraph:{...base.openGraph,title}, twitter:{...base.twitter,title}};
export default function Page(){
 const origin=siteOrigin();
 const list={'@context':'https://schema.org','@type':'ItemList',name:title,itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:origin+'/repositorio/'+p.slug}))};
 return <div className="page repository">
 {origin&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(list)}}/>}
 <span className="eyebrow">EMEKA ENGENHARIA / REPOSITÓRIO</span>
 <h1>Simuladores de <em>engenharia mecânica</em></h1>
 <p className="lead">Ajuste parâmetros, siga o fluxo no circuito e compare o consumo de energia. Cada estudo traz um vídeo, as fórmulas e uma bancada interativa.</p>
 <div className="repo-intro"><span>04 projetos completos</span><span>Acesso livre · Sem cadastro</span><span>Estudos de pré-dimensionamento</span></div><RepositoryCatalog/></div>
}
