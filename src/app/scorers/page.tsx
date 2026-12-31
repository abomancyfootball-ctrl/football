import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";
import { scorers } from "@/lib/demo-data";

export default function ScorersPage(){return <><SiteHeader/><main className="container" style={{padding:"48px 0 80px"}}><SectionHeading eyebrow="TOP SCORERS" title="هدافو البطولة"/><div className="panel" style={{padding:"8px 20px"}}>{scorers.map((p,i)=><div key={p.name} style={{display:"flex",alignItems:"center",gap:15,padding:18,borderBottom:"1px solid var(--line)"}}><strong className="gold">#{i+1}</strong><div style={{flex:1}}><b>{p.name}</b><div className="muted" style={{fontSize:12}}>{p.team}</div></div><b className="gold">{p.goals} أهداف</b></div>)}</div></main></>}
