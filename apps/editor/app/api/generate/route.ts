import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { consumeGeneration, refundGeneration } from "../../../lib/billing/quota";
import { createClient } from "../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GenerateModule = {
  generatePage: (input: { prompt?: string; industry?: string; mode?: string; useComponents?: boolean }) => Promise<unknown>;
};

async function loadGenerator(): Promise<GenerateModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "generate.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<GenerateModule>;
  return importer(href);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  let consumedFree = false;
  try {
    const body = await request.json();
    const quota = await consumeGeneration(supabase);
    if (!quota.allowed) {
      return NextResponse.json({
        error: "Free plan limit reached (10 generations per day). Upgrade to Pro for unlimited generations.",
        quota
      }, { status: 429 });
    }
    consumedFree = quota.plan === "free";
    const { generatePage } = await loadGenerator();
    const result = await generatePage(body);
    const page = result && typeof result === "object" ? result : {};
    return NextResponse.json({ ...page, quota });
  } catch (error) {
    if (consumedFree) {
      try {
        await refundGeneration(supabase);
      } catch {
        // The generation error is the one to return.
      }
    }
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
