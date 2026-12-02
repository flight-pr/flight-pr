"use client";
import { Agentation } from "agentation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Camera, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";
import { media } from "@/data/media";
import { usePageTransition } from "./use-page-transition";
import { FloatingWhatsApp } from "./floating-whatsapp";
import { isCodeProposal } from "@/lib/code-proposals/registry";
const nav = [["Home", "/"], ["Matrimoni", "/matrimoni"], ["Portfolio", "/portfolio"]];
const contactNav = ["Parliamone", "/contatti"];
export function Navbar({ baseUrl = "", embedded = false }: { baseUrl?: string; embedded?: boolean } = {}) {
  const hrefFor = (href: string) => `${baseUrl}${href}`;
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false); const { scrollY } = useScroll();
  // Separate thresholds prevent repeated toggles when scrolling around the hero boundary.
  useMotionValueEvent(scrollY, "change", (y) => {
    if (!embedded) setScrolled((current) => current ? y > 24 : y > 48);
  });
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const mobile = [...nav, contactNav];
  return <><header className={`navbar ${scrolled ? "is-scrolled" : ""} ${embedded ? "navbar-embedded" : ""}`}><Link href={hrefFor("/")} aria-label="Flight P.R. — Home" className="brand"><Image src={media.logo} width={200} height={75} alt="" preload /><span className="brand-wordmark" aria-hidden="true">FLIGHT P.R.</span></Link><nav aria-label="Navigazione principale">{nav.map(([label, href]) => <Link key={href} href={hrefFor(href)}>{label}</Link>)}</nav><Link href={hrefFor(contactNav[1])} className="nav-cta">{contactNav[0]} <ArrowUpRight size={15} /></Link><button className="menu-trigger" onClick={() => setOpen(true)} aria-label="Apri menu" aria-expanded={open}><Menu /></button></header>
    <AnimatePresence>{open && <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="mobile-menu-top"><Image src={media.logo} width={200} height={75} alt="Flight P.R." /><button onClick={() => setOpen(false)} aria-label="Chiudi menu"><X /></button></div><nav aria-label="Menu mobile">{mobile.map(([label, href], i) => <motion.div key={href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .04 * i }}><Link href={hrefFor(href)} onClick={() => setOpen(false)}><span>0{i + 1}</span>{label}</Link></motion.div>)}</nav><a className="mobile-whatsapp" href="https://wa.me/393713991692?text=Ciao,%20vorrei%20avere%20pi%C3%B9%20informazioni!">Scrivici su WhatsApp <ArrowUpRight /></a></motion.div>}</AnimatePresence></>;
}
export function Footer() { return <footer className="footer"><div className="footer-grid"><div className="footer-brand"><Image src={media.logo} width={180} height={180} alt="Logo Flight P.R." /><p>Flight Personal Recording</p><span>Fotografia · Film · Drone</span></div><div><h3>Esplora</h3><Link href="/matrimoni">Matrimoni</Link><Link href="/portfolio">Portfolio</Link></div><div><h3>Servizi</h3><Link href="/matrimoni">Fotografia</Link><Link href="/matrimoni">Video</Link><Link href="/matrimoni#drone">Drone</Link></div><div><h3>Contatti</h3><a href="mailto:info@flightpr.it">info@flightpr.it</a><a href="tel:+393713991692">+39 371 399 1692</a><address style={{ fontStyle: "normal", fontSize: 13, lineHeight: 1.7, color: "var(--muted)" }}>Viale Bruno Pelizzi 163<br/>00173 Roma</address><a href="https://instagram.com/flight_pr"><Camera size={16}/> @flight_pr</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Flight P.R. di Simone Angelini · P.IVA 18244501005</span><div><Link href="/privacy">Privacy</Link><Link href="/cookie-policy">Cookie</Link><Link href="https://dash.flightpr.it/login">Area staff</Link></div></div><div className="footer-wordmark" aria-hidden="true">FLIGHT P.R.</div></footer>; }
export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const segments = useSelectedLayoutSegments();
  usePageTransition(pathname);
  // Client landing pages already ship their own floating contact button.
  const privateArea = ["intranet", "t", "elimua", "manzone", "veronica", "lp"].includes(segments[0]) || /^\/(?:intranet|t|elimua|manzone|veronica|lp)(?:\/|$)/.test(pathname);
  const whatsapp = privateArea ? null : <FloatingWhatsApp contactPage={pathname === "/contatti"}/>;
  if (isCodeProposal(pathname.split("/")[1]) || pathname.startsWith("/proposal-canvas/")) return <>{children}</>;
  if (["intranet", "t", "lp", "veronica", "elimua", "manzone", "contatti"].includes(segments[0]) || ["/intranet", "/t/", "/lp/", "/veronica/", "/elimua/", "/manzone/", "/contatti"].some((path) => pathname === path || pathname?.startsWith(path.endsWith("/") ? path : `${path}/`))) return <>{children}{whatsapp}</>;
  return <><Navbar />{children}<Footer />{whatsapp}{process.env.NODE_ENV === "development" && <Agentation className="site-annotation-toolbar" endpoint="http://localhost:4747" />}</>;
}
