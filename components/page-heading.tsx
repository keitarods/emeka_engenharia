export function PageHeading({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return <header className="page-heading"><p className="eyebrow">{label}</p><h1>{title}</h1>{children && <p className="lead">{children}</p>}</header>;
}
export function EmptyState({ children }: { children: React.ReactNode }) { return <div className="empty"><span aria-hidden>＋</span><p>{children}</p></div>; }
