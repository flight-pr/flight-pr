"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

export function AnimatedCounter({ value, suffix = "+" }: { value: number; suffix?: string }) {
  const number = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = number.current;
    if (!element) return;
    element.textContent = `${value}${suffix}`;
    if (reducedMotion || !window.IntersectionObserver) return;

    element.textContent = `0${suffix}`;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1600, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = `${Math.round(value * eased)}${suffix}`;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    observer.observe(element);

    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value, suffix, reducedMotion]);

  return <strong aria-label={`${value}${suffix}`} style={{ fontVariantNumeric: "tabular-nums" }}><span ref={number} aria-hidden="true" style={{ fontSize: "inherit", letterSpacing: "inherit", color: "inherit", display: "inline", margin: 0 }}>{value}{suffix}</span></strong>;
}
