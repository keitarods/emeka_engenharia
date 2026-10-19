import 'server-only';
import { localEditorial } from './editorial';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
const safeLink = z.string().url().refine(v => ['https:', 'http:'].includes(new URL(v).protocol)).nullable().optional();
export const contentSchema = z.object({ id: z.string(), kind: z.enum(['profile', 'timeline', 'project', 'article', 'material', 'tool']), slug: z.string(), title: z.string(), summary: z.string(), body: z.string(), category: z.string(), tags: z.array(z.string()), date_label: z.string().nullable(), published_at: z.string().nullable(), source_url: safeLink, source_date: z.string().nullable(), image_url: z.union([z.string().regex(/^\/[a-zA-Z0-9_./-]+$/).refine(v => !v.startsWith('//') && !v.includes('..')), z.string().url().refine(v => { const url = process.env.SUPABASE_URL; return Boolean(url && v.startsWith(`${url}/storage/v1/object/public/`)); })]).nullable().optional(), metadata: z.record(z.string(), z.string()), status: z.literal('published') });
export type Content = z.infer<typeof contentSchema>;
export function publicDatabase() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
export async function readContent(kind: Content['kind']): Promise<Content[]> {
  const db = publicDatabase();
  if (!db) return localEditorial(kind);
  const { data, error } = await db.from('content').select('*').eq('kind', kind).eq('status', 'published').order('sort_order').order('published_at', { ascending: false });
  if (error) throw new Error('Não foi possível carregar o conteúdo. Tente novamente.');
  return z.array(contentSchema).parse(data);
}
