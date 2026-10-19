import type { Content } from './content';

// Precisão de ano ou mês é preservada; não fabricamos dias ausentes nas fontes.
export function startDate(event: Content): string | undefined {
  const explicit = event.metadata.start_date;
  if (explicit && /^\d{4}(?:-(?:0[1-9]|1[0-2]))?$/.test(explicit)) return explicit;
  return event.date_label?.match(/\b(?:19|20)\d{2}\b/)?.[0];
}

export function groupTimeline(events: Content[]) {
  const sorted = events.toSorted((a, b) =>
    (startDate(a) || '9999').localeCompare(startDate(b) || '9999') || a.title.localeCompare(b.title, 'pt-BR'),
  );
  const groups = new Map<string, Content[]>();
  for (const event of sorted) {
    const year = startDate(event)?.slice(0, 4) || 'Sem data';
    groups.set(year, [...(groups.get(year) || []), event]);
  }
  return Array.from(groups, ([year, items]) => ({ year, items }));
}
