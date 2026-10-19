import { pageMetadata } from '@/lib/seo';
import { contact } from '@/lib/site';
import { PageHeading } from '@/components/page-heading';
import { ContactForm } from '@/components/contact-form';
import { contactConfigured } from '@/lib/contact-server';
export const dynamic = 'force-dynamic';
export default function Page() { return <div className="page"><PageHeading label="CONTATO" title="Vamos conversar.">Projetos, oportunidades profissionais ou dúvidas sobre as ferramentas. Conte o contexto e o que você gostaria de alcançar.</PageHeading><div className="contact-layout"><div><h2>Qual é a sua ideia?</h2><p>Para projetos, descreva o problema, o estágio atual e o prazo desejado. Para oportunidades profissionais, informe a função, o modelo de trabalho e os principais desafios.</p><p><a className="button" href={contact.linkedin} target="_blank" rel="noopener noreferrer">Conversar pelo LinkedIn ↗</a></p><div className="contact-channels">
{contact.phone && <p><span>Telefone</span><a className="text-link" href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phoneLabel || contact.phone}</a></p>}
{contact.whatsapp && <p><span>WhatsApp</span><a className="text-link" href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(contact.whatsappMessage)}`} target="_blank" rel="noopener noreferrer">Conversar pelo WhatsApp ↗</a></p>}
{contact.email && <p><span>E-mail</span><a className="text-link" href={`mailto:${contact.email}`}>{contact.email}</a></p>}
{contact.location && <p><span>Localização</span>{contact.location}</p>}
</div><p className="fine">Não inclua documentos ou informações confidenciais de empresas e projetos.</p></div><ContactForm enabled={contactConfigured()}/></div></div>; }

export const metadata = pageMetadata("Contato", "Entre em contato com Matheus Keitaro para conversar sobre engenharia mecânica, máquinas, tecnologia e projetos.", "/contato");
