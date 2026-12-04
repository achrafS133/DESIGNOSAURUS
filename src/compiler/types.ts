export { INDUSTRIES, MODES, isIndustry, isMode, defaultMode } from "../tokens/load.mjs";
import type { Industry, Mode } from "../tokens/load.mjs";
export type { Industry, Mode };
export interface DesignToken { $type: string; $value: unknown }
export interface BuildResult { industry: Industry; mode: Mode; outputDirectory: string }
