import { handleContact } from '@/lib/contact';
import { contactDependencies } from '@/lib/contact-server';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const respond = (message: string, status: number) => Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });
  const site = process.env.SITE_URL;
  if (!site || request.headers.get('origin') !== new URL(site).origin) return respond('Origem não permitida.', 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return respond('Formato inválido.', 415);
  const reader = request.body?.getReader();
  if (!reader) return respond('Mensagem inválida.', 400);
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 24000) { await reader.cancel(); return respond('Mensagem muito grande.', 413); } chunks.push(value); }
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const result = await handleContact(data, contactDependencies());
    return respond(result.message, result.status);
  } catch { return respond('Mensagem inválida.', 400); }
}
