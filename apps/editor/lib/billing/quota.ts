import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConsumeResult, PlanQuota } from "./types";

function explain(message: string) {
  if (/generation_quota|consume_generation|refund_generation|schema cache/i.test(message)) {
    return "Billing is not set up yet. Run supabase/migrations/002_billing.sql in the Supabase SQL editor, then refresh.";
  }
  return message;
}

function parseQuota(value: unknown, allowedDefault = true): ConsumeResult {
  const row = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const plan = row.plan === "pro" ? "pro" : "free";
  const remaining = typeof row.remaining === "number" ? row.remaining : null;
  const used = typeof row.used === "number" ? row.used : 0;
  const limit = typeof row.limit === "number" ? row.limit : null;
  return {
    allowed: row.allowed === false ? false : allowedDefault,
    plan,
    remaining: plan === "pro" ? null : remaining,
    used,
    limit: plan === "pro" ? null : limit,
    hasCustomer: row.has_customer === true
  };
}

export async function readQuota(supabase: SupabaseClient): Promise<PlanQuota> {
  const { data, error } = await supabase.rpc("generation_quota");
  if (error) throw new Error(explain(error.message));
  const parsed = parseQuota(data);
  return {
    plan: parsed.plan,
    remaining: parsed.remaining,
    used: parsed.used,
    limit: parsed.limit,
    hasCustomer: parsed.hasCustomer
  };
}

export async function consumeGeneration(supabase: SupabaseClient): Promise<ConsumeResult> {
  const { data, error } = await supabase.rpc("consume_generation");
  if (error) throw new Error(explain(error.message));
  return parseQuota(data, false);
}

export async function refundGeneration(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase.rpc("refund_generation");
  if (error) throw new Error(explain(error.message));
}
