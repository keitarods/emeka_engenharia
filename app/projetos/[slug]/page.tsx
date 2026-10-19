import { pageMetadata } from '@/lib/seo';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { readContent } from '@/lib/content';
import { PageHeading } from '@/components/page-heading';
export const dynamic = 'force-dynamic';
async function getItem(params: Promise<{slug: string}>) { const {slug} = await params; return (await readContent('project')).find(i => i.slug === slug); }
export async function generateMetadata({params}: {params: Promise<{slug:string}>}) { const item = await getItem(params); if (!item) notFound(); return pageMetadata(item.title, item.summary, `/projetos/${item.slug}`, item.image_url || undefined, 'website'); }
export default async function Page({params}: {params: Promise<{slug:string}>}) { const item = await getItem(params); if (!item) notFound(); return <article className="page article"><PageHeading label={item.category} title={item.title}>{item.summary}</PageHeading>{item.image_url && <Image className="article-image" src={item.image_url} alt={item.title} width={1200} height={800} sizes="(max-width: 800px) 90vw, 1000px"/>}<div className="tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div><div className="prose">{item.body}</div>{Object.entries(item.metadata).map(([k,v]) => <section key={k}><h2>{k}</h2><p className="prose">{v}</p></section>)}{item.source_url && <p>Fonte: <a href={item.source_url} rel="noopener noreferrer">Matéria original ↗</a>{item.source_date && <> · {item.source_date}</>}</p>}</article>; }
