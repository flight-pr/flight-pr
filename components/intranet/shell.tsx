"use client";
import Link from "next/link";
import { internalStaffPath, SITE_ORIGIN } from "@/lib/site-origins";
import { StaffBrand } from "./brand";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Images, Inbox, LayoutDashboard, LogOut, Menu, PanelTop, Send, Users, UsersRound, X } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { browserAuth } from "@/lib/intranet/browser";
import type { Staff } from "@/lib/intranet/types";
import { useWorkspace, WorkspaceProvider } from "./workspace-data";
const StaffContext = createContext<Staff | null>(null);
export function useStaff() { return useContext(StaffContext)!; }
const navigation = [{ href: "/intranet", label: "Panoramica", icon: LayoutDashboard }, { href: "/intranet/requests", label: "Richieste dal sito", icon: Inbox }, { href: "/intranet/crm", label: "Clienti & lead", icon: Users }, { href: "/intranet/transfers", label: "File transfer", icon: Send }, { href: "/intranet/landings", label: "Landing pages", icon: PanelTop }, { href: "/intranet/portfolio", label: "Portfolio e album", icon: Images }, { href: "/intranet/team", label: "Team e impostazioni", icon: UsersRound }];
function RefreshBar() { const { refreshing } = useWorkspace(); return <div className={`staff-progress ${refreshing ? "is-active" : ""}`} role="progressbar" aria-hidden={!refreshing} aria-label="Aggiornamento in corso"/>; }
export function StaffShell({ profile, children }: { profile: Staff; children: React.ReactNode }) {
  const pathname = internalStaffPath(usePathname()); const activeHref = pathname === "/intranet/quote-settings" ? "/intranet/team" : pathname; const [open, setOpen] = useState(false); const [error, setError] = useState("");
  // Reload the document after auth changes so previous staff state cannot persist.
  async function logout() { try { const { error } = await browserAuth().auth.signOut(); if (error) throw error; location.assign(new URL("/intranet/login", window.location.origin).href); } catch { setError("Uscita non riuscita. Riprova."); } }
  return <StaffContext.Provider value={profile}><WorkspaceProvider><div className="staff-app"><aside className={`staff-sidebar ${open ? "is-open" : ""}`}><div className="staff-sidebar-brand"><Link href="/intranet" className="staff-wordmark"><StaffBrand/></Link><button className="staff-mobile-close" onClick={() => setOpen(false)} aria-label="Chiudi navigazione"><X size={20}/></button></div><nav aria-label="Navigazione area staff">{navigation.map((item) => <Link key={item.href} href={item.href} className={activeHref === item.href ? "active" : ""} onClick={() => setOpen(false)}><item.icon size={19}/>{item.label}{activeHref === item.href && <span/>}</Link>)}</nav><div className="staff-sidebar-bottom"><div className="staff-profile"><span className="staff-avatar">{profile.name.split(" ").slice(0, 2).map((n) => n[0]).join("")}</span><div><strong>{profile.name}</strong><span>{profile.role === "admin" ? "Amministratore" : "Staff"}</span></div><button onClick={logout} aria-label="Esci dal workspace" title="Esci"><LogOut size={18}/></button></div>{error && <p role="alert">{error}</p>}</div></aside>{open && <button className="staff-sidebar-overlay" aria-label="Chiudi navigazione" onClick={() => setOpen(false)}/>}<div className="staff-main"><RefreshBar/><header className="staff-topbar"><div><button className="staff-mobile-menu" onClick={() => setOpen(true)} aria-label="Apri navigazione"><Menu size={22}/></button><strong>{pathname === "/intranet/quote-settings" ? "Impostazioni preventivi" : navigation.find((n) => n.href === pathname)?.label || "Panoramica"}</strong></div><div><Link href={SITE_ORIGIN} target="_blank" rel="noreferrer">Sito pubblico <ArrowUpRight size={14}/></Link></div></header><main id="main" className="staff-content">{children}</main></div></div></WorkspaceProvider></StaffContext.Provider>;
}
