import type { Content } from '@/lib/content';
import { groupTimeline } from '@/lib/timeline';

export function Timeline({ events }: { events: Content[] }) {
  const groups = groupTimeline(events);
  return (
    <section className="career" aria-labelledby="career-title">
      <div className="section-top">
        <div>
          <p className="eyebrow">FORMAÇÃO · EXPERIÊNCIA · NOVOS CAMINHOS</p>
          <h2 id="career-title">Cada começo, um novo capítulo.</h2>
        </div>
        <p>Cada evento está no ano em que começou.<br />Clique no título para conhecer os detalhes.</p>
      </div>
      <nav className="year-links" aria-label="Ir para um ano da trajetória">
        {groups.map(({ year }) => <a key={year} href={`#ano-${year.replace(' ', '-')}`}>{year}</a>)}
      </nav>
      <ol className="career-years">
        {groups.map(({ year, items }) => (
          <li className="career-year" key={year} id={`ano-${year.replace(' ', '-')}`}>
            <h3>{year}</h3>
            <div className="career-events">
              {items.map(event => (
                <details className="career-event" key={event.id}>
                  <summary>
                    <span>
                      <span className="eyebrow">{event.category || 'Trajetória'}</span>
                      <span className="event-title">{event.title}</span>
                      <span className="event-period">{event.date_label}</span>
                    </span>
                    <span className="event-toggle" aria-hidden="true" />
                  </summary>
                  <div className="event-content">
                    {event.summary && <p>{event.summary}</p>}
                    {event.body.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                    {event.tags.length > 0 && <ul className="event-skills" aria-label="Competências relacionadas">{event.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>}
                  </div>
                </details>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
