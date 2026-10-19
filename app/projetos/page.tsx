import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { readContent } from '@/lib/content';
import { Catalog } from '@/components/catalog';
import { PageHeading, EmptyState } from '@/components/page-heading';
export const dynamic = 'force-dynamic';
export default async function Page() { const items = await readContent('project'); return <div className="page"><PageHeading label="ENGENHARIA EM CONTEXTO" title="Projetos."/>{items.length ? <Catalog items={items} base="projetos"/> : <EmptyState>Ainda não há publicações nesta seção. Conheça a trajetória profissional e explore as ferramentas disponíveis.</EmptyState>}<div className="hero-actions"><Link className="text-link" href="/trajetoria">Conhecer a trajetória →</Link><Link className="text-link" href="/ferramentas">Explorar ferramentas →</Link></div></div>; }

const archiveMetadata = pageMetadata("Projetos de engenharia", "Conheça os projetos publicados por Matheus Keitaro e suas aplicações em engenharia mecânica e desenvolvimento de soluções.", "/projetos");

export async function generateMetadata() { const items = await readContent('project'); return { ...archiveMetadata, ...(!items.length ? { robots: { index: false, follow: true } } : {}) }; }
