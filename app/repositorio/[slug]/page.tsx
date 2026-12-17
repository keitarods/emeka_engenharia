import {notFound} from 'next/navigation';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {projects} from '@/lib/repositorio/content';
import {ProjectView} from '@/components/repositorio/project';
import {pageMetadata,serializeJsonLd,siteOrigin} from '@/lib/seo';
export function generateStaticParams(){return projects.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=projects.find(p=>p.slug===slug);if(!p)return {};const m=pageMetadata(p.title,p.summary+' Simule o sistema e estime o consumo de energia.',`/repositorio/${slug}`,`/repositorio/v1/${p.media}.webp`);return {...m,title:{absolute:`${p.title} | Emeka Engenharia`},openGraph:{...m.openGraph,title:`${p.title} | Emeka Engenharia`},twitter:{...m.twitter,title:`${p.title} | Emeka Engenharia`}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=projects.find(p=>p.slug===slug);if(!p)notFound();let transcript=p.transcript;if(!transcript.length){const vtt=await readFile(path.join(process.cwd(),'public/repositorio/v1',p.media+'.vtt'),'utf8');transcript=vtt.replace('WEBVTT','').trim().split(/\n\s*\n/).map(s=>s.replace(/\.000/g,'').replace(/ --> .+\n/,' — ').replace(/\n/g,' '))}
 const origin=siteOrigin();
 const url=origin+'/repositorio/'+p.slug;
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'LearningResource',name:p.title,description:p.summary,url,inLanguage:'pt-BR',learningResourceType:'Simulador interativo',image:origin+'/repositorio/v1/'+p.media+'.webp',isAccessibleForFree:true},
  {'@type':'BreadcrumbList',itemListElement:[['Início',origin+'/'],['Repositório',origin+'/repositorio'],[p.title,url]].map(([name,item],i)=>({'@type':'ListItem',name,item,position:i+1}))}
 ]};
 return <>{origin&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}}/>}<ProjectView project={{...p,transcript}}/></>}
