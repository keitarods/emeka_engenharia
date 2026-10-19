import Link from 'next/link';
import type { Content } from '@/lib/content';

export function ProfessionalOverview({ events }: { events: Content[] }) {
  const skills = Array.from(new Set(events.flatMap(event => event.tags))).slice(0, 18);
  const education = events.filter(event => event.category === 'Formação');
  const current = events.filter(event => event.date_label?.includes('atual'));
  if (!events.length) return null;
  return <section className="professional-overview" aria-labelledby="overview-title">
    <p className="eyebrow">PERFIL PROFISSIONAL</p><h2 id="overview-title">A experiência, em poucas linhas.</h2>
    <div className="overview-grid"><div><h3>Atuação atual</h3>{current.map(event => <div className="profile-fact" key={event.id}><strong>{event.title}</strong><p>{event.date_label}</p></div>)}</div>
    <div><h3>Formação</h3>{education.map(event => <div className="profile-fact" key={event.id}><strong>{event.title}</strong><p>{event.date_label}</p></div>)}</div></div>
    <h3>Competências ao longo da trajetória</h3><ul className="skill-list">{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
    <Link className="text-link" href="/contato">Conversar sobre uma oportunidade →</Link>
  </section>;
}
