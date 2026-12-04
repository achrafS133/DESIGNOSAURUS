import type { DesignToken } from "../compiler/types.js";
export type Industry = "fintech" | "healthtech" | "devtools" | "ecommerce";
export type Mode = "light" | "dark";
export const INDUSTRIES: readonly Industry[];
export const MODES: readonly Mode[];
export function isIndustry(value: string): value is Industry;
export function isMode(value: string): value is Mode;
export function defaultMode(industry: Industry): Mode;
export function loadTheme(industry: Industry, mode?: Mode): Promise<Record<string, DesignToken>>;
