import { createPipeline } from "./orchestrator.mjs";
import { loadTheme } from "../tokens/load.mjs";
import { repairTheme, auditTheme } from "../contrast/engine.mjs";
import { repairTsx, auditTsx } from "../guardrails/ast.mjs";
import { renderStatic } from "./render.mjs";
import { auditHtml } from "../accessibility/audit.mjs";
export const validateUi=createPipeline({loadTheme,repairTheme,auditTheme,repairTsx,auditTsx,renderStatic,auditHtml});
