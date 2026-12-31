import Link from "next/link";

const links = [
  ["الرئيسية", "/"], ["الفرق", "/teams"], ["المباريات", "/matches"],
  ["الترتيب", "/standings"], ["الهدافون", "/scorers"], ["الإدارة", "/admin"]
];

export function SiteHeader() {
  return <header style={{borderBottom:"1px solid var(--line)",background:"#080b12eF",position:"sticky",top:0,zIndex:20,backdropFilter:"blur(16px)"}}>
    <div className="container" style={{height:76,display:"flex",alignItems:"center",justifyContent:"space-between",gap:20}}>
      <Link href="/" style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:42,height:42,borderRadius:14,display:"grid",placeItems:"center",background:"linear-gradient(145deg,#f1d28b,#b98635)",color:"#17130b",fontWeight:900,fontSize:20}}>أ</div>
        <div><div style={{fontWeight:900,fontSize:15}}>أبومنسي <span className="gold">الرمضانية</span></div><div className="muted" style={{fontSize:10}}>ABO MANSY CHAMPIONSHIP</div></div>
      </Link>
      <nav style={{display:"flex",gap:20,flexWrap:"wrap"}}>{links.map(([label,href])=><Link className="navlink" href={href} key={href}>{label}</Link>)}</nav>
    </div>
  </header>;
}
