"use client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
export function Reveal({ children, className = "", delay = 0, distance = 32, as = "div", onMouseEnter, onFocus, onBlur, ...attributes }: { "data-active"?: boolean; children: ReactNode; className?: string; delay?: number; distance?: number; as?: "div" | "li" | "p"; onMouseEnter?: () => void; onFocus?: () => void; onBlur?: () => void }) {
  const element = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = element.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || preference.matches || !("IntersectionObserver" in window) || !node.animate) return;
    let animation: Animation | undefined;
    const reveal = () => {
      node.style.removeProperty("opacity");
      animation = node.animate([
        { opacity: 0, translate: `0 ${distance}px` },
        { opacity: 1, translate: "0 0" },
      ], { duration: 800, delay: delay * 1000, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { reveal(); observer.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px" });
    if (node.getBoundingClientRect().top < window.innerHeight * .92) reveal();
    else { node.style.opacity = "0"; observer.observe(node); }
    const preferStatic = () => { if (preference.matches) { observer.disconnect(); animation?.cancel(); node.style.removeProperty("opacity"); } };
    preference.addEventListener("change", preferStatic);
    return () => { observer.disconnect(); animation?.cancel(); node.style.removeProperty("opacity"); preference.removeEventListener("change", preferStatic); };
  }, [delay, distance]);
  const Element = as;
  return <Element {...attributes} ref={element as React.RefObject<HTMLDivElement & HTMLLIElement & HTMLParagraphElement>} className={className} onMouseEnter={onMouseEnter} onFocus={onFocus} onBlur={onBlur}>{children}</Element>;
}
export function Eyebrow({ children }: { children: ReactNode }) { return <p className="eyebrow"><span />{children}</p>; }
export function TextLink({ href, children, inverse = false }: { href: string; children: ReactNode; inverse?: boolean }) { return <Link href={href} className={`text-link${inverse ? " inverse" : ""}`}>{children}<ArrowUpRight size={16} strokeWidth={1.5} /></Link>; }
export function DemoBadge() { return <span className="demo-badge">Progetto demo</span>; }
