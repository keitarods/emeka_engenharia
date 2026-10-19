import { siteOrigin } from '@/lib/seo';
import { toolCatalog } from '@/lib/calculators/catalog';
import type { MetadataRoute } from 'next';
import { readContent } from '@/lib/content';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const base = siteOrigin(); if (!base) return []; const [projects, articles, profiles] = await Promise.all([readContent('project'), readContent('article'), readContent('profile')]); const paths = ['', '/atuacao', '/ferramentas', '/ferramentas/modelador', ...toolCatalog.map(tool => `/ferramentas/${tool.slug}`), '/contato', ...(profiles.length ? ['/trajetoria'] : []), ...(projects.length ? ['/projetos', ...projects.map(p => `/projetos/${p.slug}`)] : []), ...(articles.length ? ['/artigos', ...articles.map(a => `/artigos/${a.slug}`)] : [])]; return paths.map(path => ({ url: `${base.replace(/\/$/, '')}${path}` })); }
