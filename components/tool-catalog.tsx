'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toolCatalog } from '@/lib/calculators/catalog';

export function ToolCatalog() {
  const [category, setCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const items = toolCatalog.filter(item => (category === 'Todas' || category === item.category) && normalize(`${item.title} ${item.description} ${item.category}`).includes(normalize(search.trim())));
  return <section aria-label="Catálogo de ferramentas">
    <label className="catalog-search">Buscar ferramenta<input type="search" placeholder="Ex.: torque, correia, fresamento…" value={search} onChange={event => setSearch(event.target.value)}/></label>
    <div className="filters" aria-label="Filtrar ferramentas por tema">{['Todas', ...new Set(toolCatalog.map(item => item.category))].map(item => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <p className="fine" role="status">{items.length} {items.length === 1 ? 'ferramenta disponível' : 'ferramentas disponíveis'}</p>
    {items.length ? items.map(item => <Link className="tool-row" href={`/ferramentas/${item.slug}`} key={item.slug}><span className="tool-number">{String(toolCatalog.indexOf(item) + 1).padStart(2, '0')}</span><div><span className="eyebrow">{item.category}</span><h2>{item.title}</h2><p>{item.description}</p></div><span aria-hidden>↗</span></Link>) : <div className="empty"><p>Nenhuma ferramenta encontrada. Tente outro termo ou categoria.</p></div>}
  </section>;
}
