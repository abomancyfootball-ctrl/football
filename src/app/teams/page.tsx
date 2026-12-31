import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";
import { teams } from "@/lib/demo-data";

export default function TeamsPage(){return <><SiteHeader/><main className="container" style={{padding:"48px 0 80px"}}><SectionHeading eyebrow="PARTICIPATING TEAMS" title="الفرق المشاركة" note="قائمة الفرق المسجلة في البطولة."/><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:15}}>{teams.map((t,i)=><article className="panel" key={t.id} style={{padding:22}}><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:32}}>{["🟡","🔵","⚽","🏆","🦅","🔴","🛡️","⭐"][i]}</span><span className="eyebrow">GROUP {t.group}</span></div><h3 style={{margin:"12px 0 4px"}}>{t.name}</h3><p className="muted" style={{fontSize:12}}>لعب {t.played} · فاز {t.won} · النقاط {t.points}</p></article>)}</div></main></>}
