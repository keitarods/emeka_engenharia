'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Content } from '@/lib/content';
export function Catalog({ items, base }: { items: Content[]; base: string }) {
  const [category, setCategory] = useState('Todos');
  const categories = ['Todos', ...new Set(items.map(i => i.category).filter(Boolean))];
  return <><div className="filters" aria-label="Filtrar por tema">{categories.map(c => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="catalog">{items.filter(i => category === 'Todos' || i.category === category).map(item => <Link className="catalog-item" href={`/${base}/${item.slug}`} key={item.id}><span className="eyebrow">{item.category || 'Engenharia'}</span><h2>{item.title} <span aria-hidden>↗</span></h2><p>{item.summary}</p><div className="tags">{item.tags.map(t => <span key={t}>{t}</span>)}</div></Link>)}</div></>;
}
