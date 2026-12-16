import {notFound} from 'next/navigation';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {projects} from '@/lib/repositorio/content';
import {ProjectView} from '@/components/repositorio/project';
import {pageMetadata} from '@/lib/seo';
export function generateStaticParams(){return projects.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=projects.find(p=>p.slug===slug);if(!p)return {};const m=pageMetadata(p.title,p.summary,`/repositorio/${slug}`,`/repositorio/v1/${p.media}.webp`);return {...m,title:{absolute:`${p.title} | Emeka Engenharia`},openGraph:{...m.openGraph,title:`${p.title} | Emeka Engenharia`},twitter:{...m.twitter,title:`${p.title} | Emeka Engenharia`}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=projects.find(p=>p.slug===slug);if(!p)notFound();let transcript=p.transcript;if(!transcript.length){const vtt=await readFile(path.join(process.cwd(),'public/repositorio/v1',p.media+'.vtt'),'utf8');transcript=vtt.replace('WEBVTT','').trim().split(/\n\s*\n/).map(s=>s.replace(/\.000/g,'').replace(/ --> .+\n/,' — ').replace(/\n/g,' '))}return <ProjectView project={{...p,transcript}}/>}
