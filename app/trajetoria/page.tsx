import { ProfessionalOverview } from '@/components/professional-overview';
import { pageMetadata, siteOrigin, serializeJsonLd } from '@/lib/seo';
import Image from 'next/image';
import { readContent } from '@/lib/content';
import { identity } from '@/lib/site';
import { PageHeading, EmptyState } from '@/components/page-heading';
import { Timeline } from '@/components/timeline';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const [profiles, events] = await Promise.all([readContent('profile'), readContent('timeline')]);
  const profile = profiles[0];
  const origin = siteOrigin();
  const schema = origin && profile ? { '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${origin}/trajetoria`, mainEntity: { '@type': 'Person', '@id': `${origin}/#person`, name: profile.title, description: profile.summary, sameAs: [identity.linkedin], ...(profile.image_url ? { image: new URL(profile.image_url, origin).href } : {}) } } : null;
  return (
    <div className="page journey-page">{schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}/>}
      <div className="journey-intro">
        <div>
          <PageHeading label="SOBRE & TRAJETÓRIA" title={profile ? 'Da fábrica à robótica.' : 'Trajetória.'}>
            {profile?.summary}
          </PageHeading>
          <div className="profile-links">
            <a className="text-link" href={identity.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a className="text-link" href="/documents/matheus-keitaro-linkedin.pdf" download>Perfil do LinkedIn · PDF ↓</a>
          </div>
        </div>
        {profile?.image_url && <div className="journey-photo"><Image src={profile.image_url} alt={`Retrato de ${profile.title}`} fill priority sizes="(max-width: 800px) 90vw, 400px" /></div>}
      </div>
      <ProfessionalOverview events={events}/>
      {profile?.body && <section className="journey-story" aria-label="Apresentação profissional">{profile.body.split(/\n\s*\n/).filter(Boolean).map((text, index) => <p key={index}>{text}</p>)}</section>}
      {events.length ? <Timeline events={events} /> : <EmptyState>Nenhum marco da trajetória publicado por enquanto.</EmptyState>}
    </div>
  );
}

export const metadata = pageMetadata("Sobre e trajetória", "A trajetória de Matheus Keitaro: do SENAI e da engenharia de válvulas à tecnologia, análise de dados e robótica agrícola.", "/trajetoria");
