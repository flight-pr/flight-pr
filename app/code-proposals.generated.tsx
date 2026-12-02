"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
export const proposalComponents: Record<string, ComponentType> = {
"villa-dei-volsci": dynamic(() => import("./_proposals/villa-dei-volsci/page"), { ssr: false }),
};
