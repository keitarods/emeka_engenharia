import { handleContact, type ContactDependencies } from '../contact';

export const CONTACT_BODY_LIMIT = 24_000;
export const CONTACT_READ_TIMEOUT_MS = 5_000;

// Falha fechada: configuração inválida nunca autoriza origem e não gera stack trace.
export function contactOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.origin : null;
  } catch { return null; }
}

type Options = {
  siteUrl?: string;
  dependencies: () => ContactDependencies;
  readTimeoutMs?: number;
};

export async function handleContactRequest(request: Request, options: Options): Promise<Response> {
  const respond = (message: string, status: number) => Response.json({ message }, {
    status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
  const origin = contactOrigin(options.siteUrl);
  if (!origin || request.headers.get('origin') !== origin) return respond('Origem não permitida.', 403);
  if (request.method !== 'POST') return respond('Método não permitido.', 405);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return respond('Formato inválido.', 415);
  }
  const declaredLength = request.headers.get('content-length');
  if (declaredLength !== null && (!/^\d+$/.test(declaredLength) || !Number.isSafeInteger(Number(declaredLength)))) {
    return respond('Mensagem inválida.', 400);
  }
  if (Number(declaredLength) > CONTACT_BODY_LIMIT) return respond('Mensagem muito grande.', 413);
  if (!request.body || request.signal.aborted) return respond('Mensagem inválida.', 400);
  const reader = request.body.getReader();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  request.signal.addEventListener('abort', cancel, { once: true });
  try {
    const read = async () => {
      const chunks: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > CONTACT_BODY_LIMIT) { cancel(); return null; }
        chunks.push(value);
      }
      return Buffer.concat(chunks, size);
    };
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { timedOut = true; cancel(); reject(new Error('body-timeout')); }, options.readTimeoutMs ?? CONTACT_READ_TIMEOUT_MS);
    });
    const body = await Promise.race([read(), deadline]);
    // O prazo cobre só a leitura; o transporte SMTP já tem seus próprios limites.
    clearTimeout(timer);
    if (timedOut) return respond('Tempo de envio excedido.', 408);
    if (body === null) return respond('Mensagem muito grande.', 413);
    if (request.signal.aborted) return respond('Mensagem inválida.', 400);
    const data: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body));
    const result = await handleContact(data, options.dependencies());
    return respond(result.message, result.status);
  } catch {
    return respond(timedOut ? 'Tempo de envio excedido.' : 'Mensagem inválida.', timedOut ? 408 : 400);
  } finally {
    clearTimeout(timer);
    request.signal.removeEventListener('abort', cancel);
    try { reader.releaseLock(); } catch { /* A leitura pendente é cancelada acima. */ }
  }
}
