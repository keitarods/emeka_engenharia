import 'server-only';
import { contactOrigin } from './security/contact-request';
import { createHmac } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import type { ContactDependencies } from './contact';
export function contactConfigured() { return Boolean(contactOrigin(process.env.SITE_URL)) && ['SITE_URL','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','BREVO_SMTP_USER','BREVO_SMTP_PASSWORD','CONTACT_FROM','CONTACT_TO','CONTACT_HASH_SECRET'].every(k => Boolean(process.env[k])) && (process.env.CONTACT_HASH_SECRET?.length ?? 0) >= 32; }
export function contactDependencies(): ContactDependencies {
  return {
    configured: contactConfigured(),
    async allow(email) {
      const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
      const key = createHmac('sha256', process.env.CONTACT_HASH_SECRET!).update(email).digest('hex');
      const { data, error } = await db.rpc('consume_contact_quota', { email_key: key });
      if (error) throw new Error('Quota indisponível');
      return data === true;
    },
    async send(contact) {
      const port = Number(process.env.BREVO_SMTP_PORT || '587');
      const transport = nodemailer.createTransport({ host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com', port, secure: port === 465, requireTLS: port !== 465, auth: { user: process.env.BREVO_SMTP_USER, pass: process.env.BREVO_SMTP_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000 });
      try {
        const result = await transport.sendMail({ from: process.env.CONTACT_FROM, to: process.env.CONTACT_TO, replyTo: contact.email, subject: 'Contato pelo site pessoal', text: `Nome: ${contact.name}\nE-mail: ${contact.email}\n\n${contact.message}` });
        if (!result.accepted?.length || result.rejected?.length) throw new Error('Destinatário não aceito');
      } finally { transport.close(); }
    }
  };
}
