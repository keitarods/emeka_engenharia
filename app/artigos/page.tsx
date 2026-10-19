import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { readContent } from '@/lib/content';
import { Catalog } from '@/components/catalog';
import { PageHeading, EmptyState } from '@/components/page-heading';
export const dynamic = 'force-dynamic';
export default async function Page() { const items = await readContent('article'); return <div className="page"><PageHeading label="CONTEÚDO TÉCNICO" title="Ideias e conhecimento."/>{items.length ? <Catalog items={items} base="artigos"/> : <EmptyState>Ainda não há publicações nesta seção. Conheça a trajetória profissional e explore as ferramentas disponíveis.</EmptyState>}<div className="hero-actions"><Link className="text-link" href="/trajetoria">Conhecer a trajetória →</Link><Link className="text-link" href="/ferramentas">Explorar ferramentas →</Link></div></div>; }

const archiveMetadata = pageMetadata("Artigos de engenharia e tecnologia", "Explore os artigos publicados por Matheus Keitaro sobre engenharia aplicada, máquinas e tecnologia.", "/artigos");

export async function generateMetadata() { const items = await readContent('article'); return { ...archiveMetadata, ...(!items.length ? { robots: { index: false, follow: true } } : {}) }; }
