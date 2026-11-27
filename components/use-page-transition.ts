"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import "./page-transition.css";

const publicPage = (path: string) => /^\/(?:$|matrimoni(?:\/|$)|portfolio(?:\/|$)|contatti(?:\/|$)|privacy(?:\/|$)|cookie-policy(?:\/|$))/.test(path);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function usePageTransition(pathname: string) {
  const router = useRouter();
  const previousPath = useRef(pathname);
  const committed = useRef<(() => void) | null>(null);
  const active = useRef<ViewTransition | null>(null);

  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (publicPage(pathname) && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (!changed) return;
    if (committed.current) {
      const resolve = committed.current;
      committed.current = null;
      // Resolve during the DOM commit, before the browser captures the new page.
      resolve();
      return;
    }
    if (!publicPage(pathname) || reducedMotion()) return;
    // History navigation and browsers without native transitions still get a fade-in.
    const content = document.getElementById("main");
    const animation = content?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
    return () => animation?.cancel();
  }, [pathname]);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useEffect(() => {
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.hasAttribute("download") || link.target && link.target !== "_self") return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || !publicPage(window.location.pathname) || !publicPage(destination.pathname)) return;
      if (destination.pathname === window.location.pathname) {
        if (!destination.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        return;
      }
      if (reducedMotion() || !document.startViewTransition) return;

      event.preventDefault();
      // Next Link keeps its prefetching; only the actual navigation is coordinated.
      active.current?.skipTransition();
      committed.current?.();
      committed.current = null;
      const transition = document.startViewTransition(() => new Promise<void>((resolve) => {
        committed.current = resolve;
        router.push(`${destination.pathname}${destination.search}${destination.hash}`);
      }));
      active.current = transition;
      // A slow connection must not leave the old page frozen or prevent another click.
      const timeout = window.setTimeout(() => {
        transition.skipTransition();
        if (active.current === transition) {
          committed.current?.();
          committed.current = null;
        }
      }, 1200);
      void transition.ready.catch(() => {});
      void transition.finished.catch(() => {}).finally(() => {
        window.clearTimeout(timeout);
        if (active.current === transition) active.current = null;
      });
    }
    document.addEventListener("click", navigate, true);
    return () => document.removeEventListener("click", navigate, true);
  }, [router]);

  useEffect(() => () => {
    active.current?.skipTransition();
    committed.current?.();
  }, []);
}
