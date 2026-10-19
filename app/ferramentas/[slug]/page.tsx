import { pageMetadata } from '@/lib/seo';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calculator } from '@/components/calculator';
import { PageHeading } from '@/components/page-heading';
import { calculators, findCalculator } from '@/lib/calculators/catalog';

export const dynamicParams = false;
export function generateStaticParams() { return calculators.map(item => ({ slug: item.slug })); }
export async function generateMetadata({ params }: { params: Promise<{slug: string}> }) {
  const calculator = findCalculator((await params).slug);
  if (!calculator) notFound();
  return pageMetadata(calculator.title, calculator.description, `/ferramentas/${calculator.slug}`);
}
export default async function Page({ params }: { params: Promise<{slug: string}> }) {
  const calculator = findCalculator((await params).slug);
  if (!calculator) notFound();
  return <div className="page">
    <Link className="text-link back-link" href="/ferramentas">← Todas as ferramentas</Link>
    <PageHeading label={`FERRAMENTAS / ${calculator.category.toUpperCase()}`} title={calculator.title}>{calculator.description}</PageHeading>
    <p className="calculator-instructions">{calculator.instructions}</p>
    <Calculator slug={calculator.slug}/>
    <section className="calculation-method" aria-labelledby="method-title">
      <h2 id="method-title">Como o cálculo funciona</h2>
      <div className="method-grid"><div><h3>Fórmulas e unidades</h3><ul className="formula-list">{calculator.formulas.map(formula => <li key={formula}>{formula}</li>)}</ul></div><div><h3>Hipóteses e limites</h3><p>{calculator.assumptions}</p><h3>Referências técnicas</h3><ul className="source-list">{calculator.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a></li>)}</ul></div></div>
    </section>
  </div>;
}
