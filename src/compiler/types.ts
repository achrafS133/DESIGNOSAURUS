export const INDUSTRIES = ["fintech", "healthtech", "devtools"] as const;
export type Industry = typeof INDUSTRIES[number];
export interface DesignToken { $type: string; $value: unknown }
export interface BuildResult { industry: Industry; outputDirectory: string }
export function isIndustry(value: string): value is Industry {
  return INDUSTRIES.some(industry => industry === value);
}
