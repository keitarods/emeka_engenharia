import { z } from 'zod';
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100).refine(v => !/[\r\n\x00-\x1f]/.test(v)),
  email: z.email().max(254).refine(v => !/[\r\n]/.test(v)),
  message: z.string().trim().min(20).max(5000),
  website: z.string().max(0).optional()
}).strict();
export type Contact = z.infer<typeof contactSchema>;
export type ContactDependencies = { configured: boolean; allow: (email: string) => Promise<boolean>; send: (contact: Contact) => Promise<void> };
export async function handleContact(data: unknown, deps: ContactDependencies) {
  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) return { status: 400, message: 'Confira o nome, o e-mail e a mensagem (20 a 5.000 caracteres).' };
  if (!deps.configured) return { status: 503, message: 'O envio de mensagens ainda não está disponível.' };
  try {
    if (!await deps.allow(parsed.data.email.toLowerCase())) return { status: 429, message: 'Limite de mensagens atingido. Tente novamente mais tarde.' };
    await deps.send(parsed.data);
    return { status: 200, message: 'Mensagem aceita pelo servidor de e-mail. Obrigado pelo contato!' };
  } catch { return { status: 503, message: 'Não foi possível enviar a mensagem. Tente novamente mais tarde.' }; }
}
