import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";
import { matches } from "@/lib/demo-data";

export default function MatchesPage(){return <><SiteHeader/><main className="container" style={{padding:"48px 0 80px"}}><SectionHeading eyebrow="FIXTURES & RESULTS" title="المباريات والنتائج" note="مواعيد المواجهات ونتائج المباريات."/><div className="panel" style={{padding:"8px 20px"}}>{matches.map(m=><div key={m.id} style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",alignItems:"center",gap:12,padding:"20px 0",borderBottom:"1px solid var(--line)"}}><div><b>{m.home}</b><div className="muted" style={{fontSize:12,marginTop:5}}>{m.date}</div></div><div style={{textAlign:"center"}}><div className="gold" style={{fontWeight:900,fontSize:20}}>{m.score}</div><div className="muted" style={{fontSize:11}}>{m.status} · {m.time}</div></div><div style={{textAlign:"left"}}><b>{m.away}</b></div></div>)}</div></main></>}
