import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "دورة قرية أبومنسي الرمضانية",
  description: "تابع أخبار ونتائج وترتيب دورة قرية أبومنسي الرمضانية لكرة القدم."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
