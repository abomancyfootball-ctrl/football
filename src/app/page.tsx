"use client"

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Goal, Shield, Trophy, Users, Star, TrendingUp } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";
import { demoTournament, matches, scorers, teams } from "@/lib/demo-data";

export default function Home() {
  const upcoming = matches.find(m => m.status === "قادمة");

  const stats = [
    { label: "الفرق المشاركة", value: demoTournament.teams, icon: Users, color: "var(--cyan)" },
    { label: "المباريات", value: demoTournament.matches, icon: CalendarDays, color: "var(--gold)" },
    { label: "الأهداف", value: demoTournament.goals, icon: Goal, color: "#10b981" },
    { label: "اللاعبين", value: "128", icon: Star, color: "#8b5cf6" }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <>
      <SiteHeader />
      <main className="hero-bg" style={{ overflow: "hidden" }}>
        {/* Background Glows */}
        <div style={{ position: "fixed", top: "10%", right: "5%", width: "40vw", height: "40vw", background: "radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: -1 }} />
        <div style={{ position: "fixed", bottom: "10%", left: "5%", width: "30vw", height: "30vw", background: "radial-gradient(circle, rgba(245, 158, 11, 0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: -1 }} />

        {/* Hero Section */}
        <section style={{ padding: "80px 0 60px", position: "relative" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 60, alignItems: "center" }}>
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <div className="eyebrow" style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                  <Trophy size={14} /> الموسم {demoTournament.year} · البطولة الرسمية
                </div>
                <h1 style={{ fontSize: "clamp(40px, 7vw, 72px)", lineHeight: 1.1, fontWeight: 900, margin: "0 0 24px", letterSpacing: "-1px" }}>
                  دورة قرية<br />
                  <span className="gold" style={{ textShadow: "0 0 30px rgba(245, 158, 11, 0.3)" }}>أبومنسي الرمضانية</span>
                </h1>
                <p className="muted" style={{ fontSize: 18, lineHeight: 1.8, maxWidth: 580, marginBottom: 32 }}>
                  عِش أجواء الإثارة والمتعة في أكبر محفل رياضي رمضاني. تابع النتائج، الإحصائيات، وترتيب الفرق لحظة بلحظة.
                </p>
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <Link className="btn-primary" href="/matches" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    جدول المباريات <ArrowLeft size={18} />
                  </Link>
                  <Link className="btn-ghost" href="/standings">ترتيب البطولة</Link>
                </div>
              </motion.div>

              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="panel glow-panel"
                style={{ padding: 32, position: "relative" }}
              >
                <div style={{ position: "absolute", top: 0, right: 0, padding: 12 }}>
                  <div style={{ padding: "4px 12px", borderRadius: 20, background: "rgba(245, 158, 11, 0.15)", color: "var(--gold)", fontSize: 11, fontWeight: 800 }}>
                    مباشر الآن
                  </div>
                </div>

                <div className="eyebrow" style={{ marginBottom: 24 }}>المباراة القادمة</div>
                {upcoming ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "30px 0" }}>
                      <div style={{ textAlign: "center", flex: 1 }}>
                        <div className="animate-float" style={{ fontSize: 48, marginBottom: 12 }}>🛡️</div>
                        <b style={{ fontSize: 18 }}>{upcoming.home}</b>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                        <div style={{ color: "var(--gold)", fontWeight: 900, fontSize: 24, fontStyle: "italic" }}>VS</div>
                        <div style={{ fontSize: 11, background: "rgba(255,255,255,0.05)", padding: "2px 8px", borderRadius: 4 }}>10:30 PM</div>
                      </div>
                      <div style={{ textAlign: "center", flex: 1 }}>
                        <div className="animate-float" style={{ fontSize: 48, marginBottom: 12, animationDelay: "1s" }}>🏆</div>
                        <b style={{ fontSize: 18 }}>{upcoming.away}</b>
                      </div>
                    </div>
                    <div style={{ borderTop: "1px solid var(--line)", paddingTop: 20, display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                      <span className="muted"><CalendarDays size={14} style={{ verticalAlign: "middle", marginLeft: 6 }} /> {upcoming.date}</span>
                      <span className="cyan">استاد القرية الرئيسي</span>
                    </div>
                  </>
                ) : (
                  <p className="muted">لا توجد مباريات قادمة حالياً.</p>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="container" style={{ padding: "20px 0 60px" }}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}
          >
            {stats.map((stat) => (
              <motion.div variants={itemVariants} className="stat panel" key={stat.label} style={{ borderBottom: `2px solid ${stat.color}33` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="muted" style={{ fontSize: 14, fontWeight: 600 }}>{stat.label}</span>
                  <stat.icon size={20} style={{ color: stat.color }} />
                </div>
                <div style={{ fontSize: 36, fontWeight: 900, marginTop: 12, letterSpacing: "-1px" }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: stat.color, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                  <TrendingUp size={12} /> +12% عن العام الماضي
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Content Grid */}
        <section className="container" style={{ paddingBottom: 80 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: 32 }}>
            {/* Latest Results */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SectionHeading eyebrow="MATCH CENTER" title="آخر النتائج" note="نتائج المواجهات النهائية في دور المجموعات." />
              <div className="panel" style={{ padding: 8, marginTop: 20 }}>
                {matches.filter(m => m.status === "انتهت").slice(0, 4).map((m, idx) => (
                  <div key={m.id} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    borderBottom: idx === 3 ? "none" : "1px solid var(--line)",
                    background: idx % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                    borderRadius: 12
                  }}>
                    <span style={{ flex: 1, fontWeight: 700 }}>{m.home}</span>
                    <div style={{
                      background: "rgba(245, 158, 11, 0.1)",
                      padding: "4px 16px",
                      borderRadius: 8,
                      color: "var(--gold)",
                      fontWeight: 900,
                      fontSize: 18,
                      margin: "0 15px",
                      minWidth: 70,
                      textAlign: "center"
                    }}>
                      {m.score}
                    </div>
                    <span style={{ flex: 1, textAlign: "left", fontWeight: 700 }}>{m.away}</span>
                  </div>
                ))}
              </div>
              <Link href="/matches" className="navlink" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 20, fontWeight: 700 }}>
                مشاهدة جميع المباريات <ArrowLeft size={16} />
              </Link>
            </motion.div>

            {/* Top Scorers */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <SectionHeading eyebrow="GOLDEN BOOT" title="هدافو البطولة" />
              <div className="panel" style={{ padding: "12px 24px", marginTop: 20 }}>
                {scorers.map((s, i) => (
                  <div key={s.name} style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "16px 0",
                    borderBottom: i === scorers.length - 1 ? "none" : "1px solid var(--line)"
                  }}>
                    <div style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: i === 0 ? "var(--gold)" : "rgba(255,255,255,0.05)",
                      color: i === 0 ? "#000" : "#fff",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 900,
                      fontSize: 14
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800 }}>{s.name}</div>
                      <div className="muted" style={{ fontSize: 12 }}>{s.team}</div>
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontWeight: 900, color: "var(--gold)", fontSize: 20 }}>{s.goals}</div>
                      <div className="muted" style={{ fontSize: 10 }}>أهداف</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Teams Section */}
        <section className="container" style={{ paddingBottom: 100 }}>
          <SectionHeading eyebrow="PARTICIPATING TEAMS" title="الفرق المشاركة" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginTop: 30 }}>
            {teams.slice(0, 4).map((t, i) => (
              <motion.div
                key={t.id}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
              >
                <Link href="/teams" className="panel glow-panel" style={{ padding: 32, textAlign: "center", display: "block" }}>
                  <div style={{
                    fontSize: 48,
                    marginBottom: 20,
                    width: 80,
                    height: 80,
                    margin: "0 auto 20px",
                    background: "rgba(255,255,255,0.03)",
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center"
                  }}>
                    {["🟡", "🔵", "⚽", "🏆"][i]}
                  </div>
                  <b style={{ fontSize: 20, display: "block" }}>{t.name}</b>
                  <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>المجموعة {t.group} · {t.played} مباريات</div>
                  <div style={{ marginTop: 20, height: 1, background: "var(--line)" }} />
                  <div style={{ marginTop: 16, fontSize: 11, color: "var(--cyan)", fontWeight: 800 }}>عرض ملف الفريق</div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ borderTop: "1px solid var(--line)", padding: "40px 20px", textAlign: "center", background: "rgba(0,0,0,0.3)" }}>
        <div className="container">
          <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 12 }}>أبومنسي <span className="gold">الرمضانية</span></div>
          <p className="muted" style={{ fontSize: 14, maxWidth: 500, margin: "0 auto 24px" }}>
            البطولة السنوية لكرة القدم بقرية أبومنسي. تجمعنا الروح الرياضية في ليالي رمضان المباركة.
          </p>
          <div style={{ fontSize: 12 }} className="muted">
            © {new Date().getFullYear()} دورة أبومنسي. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @media (max-width: 768px) {
          main section {
            padding: 40px 0 !important;
          }
          .container {
            width: calc(100% - 32px);
          }
          h1 {
            text-align: center;
          }
          p.muted {
            text-align: center;
            margin-inline: auto;
          }
          .btn-primary, .btn-ghost {
            width: 100%;
            justify-content: center;
          }
          .eyebrow {
            justify-content: center;
          }
        }
      `}</style>
    </>
  );
}
