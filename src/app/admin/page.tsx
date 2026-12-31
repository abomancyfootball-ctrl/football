"use client"

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, LayoutDashboard, Users, Trophy, Calendar, Settings, Image as ImageIcon, ArrowRight, ShieldCheck, LogOut } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SectionHeading } from "@/components/section-heading";

const modules = [
  { title: "إدارة البطولات", desc: "إنشاء بطولة وتحديد نظامها وسنتها.", icon: Trophy, color: "var(--gold)" },
  { title: "إدارة الفرق", desc: "إضافة الفرق والشعارات والمجموعات.", icon: Users, color: "var(--cyan)" },
  { title: "إدارة المباريات", desc: "المواعيد والنتائج وأحداث اللقاء.", icon: Calendar, color: "#10b981" },
  { title: "إدارة اللاعبين", desc: "ملفات اللاعبين وأرقام القمصان.", icon: ShieldCheck, color: "#8b5cf6" },
  { title: "الأخبار والمعرض", desc: "إدارة محتوى الموقع والصور.", icon: ImageIcon, color: "#f43f5e" },
  { title: "الإعدادات", desc: "ربط قاعدة البيانات وإعدادات الموقع.", icon: Settings, color: "#64748b" }
];

export default function AdminPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin123") {
      setIsAuthorized(true);
      setError("");
    } else {
      setError("كلمة المرور غير صحيحة");
    }
  };

  if (!isAuthorized) {
    return (
      <>
        <SiteHeader />
        <main className="container" style={{ minHeight: "80vh", display: "grid", placeItems: "center", padding: "40px 0" }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="panel glow-panel"
            style={{ padding: 40, width: "100%", maxWidth: 400, textAlign: "center" }}
          >
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(245, 158, 11, 0.1)", display: "grid", placeItems: "center", margin: "0 auto 24px" }}>
              <Lock className="gold" size={32} />
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>لوحة الإدارة</h2>
            <p className="muted" style={{ fontSize: 14, marginBottom: 32 }}>يرجى إدخال كلمة المرور للوصول إلى مركز التحكم</p>

            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ position: "relative" }}>
                <input
                  type="password"
                  placeholder="كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid var(--line)",
                    color: "#fff",
                    fontSize: 16,
                    textAlign: "center"
                  }}
                  autoFocus
                />
              </div>
              {error && <div style={{ color: "#f43f5e", fontSize: 13, fontWeight: 600 }}>{error}</div>}
              <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: 8 }}>
                تسجيل الدخول
              </button>
            </form>

            <Link href="/" className="navlink" style={{ display: "block", marginTop: 24, fontSize: 13 }}>
              ← العودة للموقع
            </Link>
          </motion.div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="container" style={{ padding: "48px 0 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
          <SectionHeading
            eyebrow="CONTROL CENTER"
            title="لوحة إدارة البطولة"
            note="أهلاً بك في لوحة التحكم. يمكنك إدارة جميع جوانب البطولة من هنا."
          />
          <button
            onClick={() => setIsAuthorized(false)}
            className="btn-ghost"
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", fontSize: 13, color: "#f43f5e" }}
          >
            <LogOut size={16} /> تسجيل الخروج
          </button>
        </div>

        <div className="panel" style={{ padding: 24, marginBottom: 32, background: "rgba(245, 158, 11, 0.05)", borderColor: "rgba(245, 158, 11, 0.2)" }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--gold)", color: "#000", display: "grid", placeItems: "center" }}>
              <LayoutDashboard size={20} />
            </div>
            <div>
              <b className="gold">وضع التجربة نشط</b>
              <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
                أنت تشاهد واجهة الإدارة حالياً. لربط البيانات الحقيقية، يرجى إعداد جداول Supabase وتحديث ملفات الـ lib.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {modules.map((m, idx) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ scale: 1.02 }}
              className="panel glow-panel"
              style={{ padding: 24, cursor: "pointer" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: `${m.color}15`,
                  color: m.color,
                  display: "grid",
                  placeItems: "center"
                }}>
                  <m.icon size={24} />
                </div>
                <ArrowRight size={18} className="muted" />
              </div>
              <h3 style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 800 }}>{m.title}</h3>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>{m.desc}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                <span className="eyebrow" style={{ color: "#10b981", letterSpacing: 0.5 }}>جاهز للعمل</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop: 40, padding: 24, borderRadius: 20, background: "rgba(255,255,255,0.02)", border: "1px dashed var(--line)" }}>
          <h4 style={{ margin: "0 0 12px", fontSize: 15 }}>إحصائيات النظام</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 24 }}>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>آخر مزامنة</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>منذ 5 دقائق</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>إصدار النظام</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>v1.0.4 - Alpha</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>حالة قاعدة البيانات</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, color: "#10b981" }}>متصل</div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
