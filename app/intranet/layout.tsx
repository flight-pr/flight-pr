import type { Metadata } from "next";
import { staffFont } from "@/lib/intranet/font";
import "@/components/intranet/intranet.css";
export const metadata: Metadata = { title: "Area staff", robots: { index: false, follow: false }, alternates: { canonical: null }, referrer: "no-referrer" };
export default function IntranetLayout({ children }: { children: React.ReactNode }) { return <div className={staffFont.variable} style={{ display: "contents" }}>{children}</div>; }
