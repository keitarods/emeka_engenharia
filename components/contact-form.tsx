'use client';
import { useState, type FormEvent } from 'react';
export function ContactForm({ enabled }: { enabled: boolean }) {
  const [pending, setPending] = useState(false), [feedback, setFeedback] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; setPending(true); setFeedback('');
    try { const data = Object.fromEntries(new FormData(form)); const response = await fetch('/api/contato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const result = await response.json(); setFeedback(result.message); if (response.ok) form.reset(); }
    catch { setFeedback('Falha de conexão. Tente novamente mais tarde.'); } finally { setPending(false); }
  }
  return <form className="panel" onSubmit={submit}><label>Nome<input name="name" autoComplete="name" required minLength={2} maxLength={100} disabled={!enabled}/></label><label>E-mail<input name="email" type="email" autoComplete="email" required maxLength={254} disabled={!enabled}/></label><label>Mensagem<textarea name="message" required minLength={20} maxLength={5000} disabled={!enabled}/></label><div className="honey" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div><p className="fine">Seus dados serão usados para responder ao contato. O envio utiliza Brevo; um identificador criptográfico do e-mail é usado temporariamente para limitar abuso. Este formulário não inscreve você em newsletters.</p><button className="button" type="submit" disabled={!enabled || pending}>{pending ? 'Enviando…' : 'Enviar mensagem ↗'}</button>{!enabled && <p className="feedback">Envio indisponível enquanto o serviço de e-mail é configurado.</p>}<div role="status" aria-live="polite">{feedback && <p className="feedback">{feedback}</p>}</div></form>;
}
