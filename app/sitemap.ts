import { projects } from '@/lib/repositorio/content';
import { siteOrigin } from '@/lib/seo';
import { toolCatalog } from '@/lib/calculators/catalog';
import type { MetadataRoute } from 'next';
import { readContent } from '@/lib/content';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const base = siteOrigin(); if (!base) return []; const [editorialProjects, articles, profiles] = await Promise.all([readContent('project'), readContent('article'), readContent('profile')]); const paths = ['/repositorio', ...projects.map(p => `/repositorio/${p.slug}`), '', '/atuacao', '/ferramentas', '/ferramentas/modelador', ...toolCatalog.map(tool => `/ferramentas/${tool.slug}`), '/contato', ...(profiles.length ? ['/trajetoria'] : []), ...(editorialProjects.length ? ['/projetos', ...editorialProjects.map(p => `/projetos/${p.slug}`)] : []), ...(articles.length ? ['/artigos', ...articles.map(a => `/artigos/${a.slug}`)] : [])]; return paths.map(path => ({ url: `${base.replace(/\/$/, '')}${path}` })); }
