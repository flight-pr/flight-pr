"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./ui";
import type { Activity, Contact, Landing, Staff, Transfer } from "@/lib/intranet/types";

export type Overview = { contacts: Contact[]; landings: Landing[]; staff: Staff[]; transfers: Transfer[]; activities: Activity[]; r2Configured: boolean };
export type Part = "contacts" | "landings" | "staff" | "transfers" | "activities";
type Workspace = {
  data: Overview | null;
  /** Message of the last failed load; cleared by the next success. */
  loadError: string;
  /** True while any request is in flight (drives the progress bar, never blocks the UI). */
  refreshing: boolean;
  /** Fetch only the given parts (all when omitted) and merge them into the cached data. */
  refresh: (parts?: Part[], options?: { silent?: boolean }) => Promise<void>;
  /** Synchronous local patch used for optimistic updates. */
  update: (fn: (current: Overview) => Overview) => void;
  /** Revalidate in the background if the cache is older than `maxAge` ms. */
  revalidate: (parts: Part[], maxAge?: number) => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);
export function useWorkspace() { return useContext(WorkspaceContext)!; }

const BACKGROUND_INTERVAL = 60_000;
const FOCUS_STALE_AFTER = 30_000;

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Overview | null>(null);
  const [loadError, setLoadError] = useState("");
  const [pending, setPending] = useState(0);
  const dataRef = useRef<Overview | null>(null);
  const stamps = useRef<Partial<Record<Part, number>>>({});
  const inflight = useRef(new Map<string, Promise<void>>());
  const generation = useRef(0);

  const refresh = useCallback((parts?: Part[], options?: { silent?: boolean }) => {
    // Without a cache the partial payload would be incomplete: load everything once.
    const requested = dataRef.current ? parts : undefined;
    const key = `${generation.current}:${requested ? [...requested].sort().join(",") : "all"}`;
    const existing = inflight.current.get(key);
    if (existing) return existing;
    const started = generation.current;
    const run = (async () => {
      setPending((n) => n + 1);
      try {
        const next = await api<Partial<Overview>>(requested ? `overview?parts=${requested.join(",")}` : "overview");
        if (started !== generation.current) return; // a newer optimistic write superseded this response
        const merged = { ...(dataRef.current || {}), ...next } as Overview;
        dataRef.current = merged; setData(merged); setLoadError("");
        const now = Date.now();
        for (const part of requested || (["contacts", "landings", "staff", "transfers", "activities"] as Part[])) stamps.current[part] = now;
      } catch (e) {
        if (!options?.silent || !dataRef.current) setLoadError((e as Error).message);
      } finally {
        inflight.current.delete(key); setPending((n) => n - 1);
      }
    })();
    inflight.current.set(key, run);
    return run;
  }, []);

  const update = useCallback((fn: (current: Overview) => Overview) => {
    if (!dataRef.current) return;
    generation.current += 1;
    const next = fn(dataRef.current);
    dataRef.current = next; setData(next);
  }, []);

  const revalidate = useCallback((parts: Part[], maxAge = 15_000) => {
    const now = Date.now();
    if (!dataRef.current || parts.some((part) => now - (stamps.current[part] || 0) > maxAge)) void refresh(parts, { silent: true });
  }, [refresh]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    const visible = () => document.visibilityState === "visible";
    const stale = () => { if (visible() && Object.values(stamps.current).every((t) => Date.now() - (t || 0) > FOCUS_STALE_AFTER)) void refresh(undefined, { silent: true }); };
    const timer = setInterval(() => { if (visible()) void refresh(undefined, { silent: true }); }, BACKGROUND_INTERVAL);
    document.addEventListener("visibilitychange", stale); window.addEventListener("focus", stale); window.addEventListener("online", stale);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", stale); window.removeEventListener("focus", stale); window.removeEventListener("online", stale); };
  }, [refresh]);

  const value = useMemo(() => ({ data, loadError, refreshing: pending > 0, refresh, update, revalidate }), [data, loadError, pending, refresh, update, revalidate]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
