export function SectionHeading({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return <div style={{marginBottom:20}}><div className="eyebrow">{eyebrow}</div><h2 className="section-title">{title}</h2>{note && <p className="muted" style={{margin:"5px 0 0",fontSize:13}}>{note}</p>}</div>;
}
