import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EngineModule = {
  restorePage: (input: unknown) => Promise<unknown>;
};

async function loadEngine(): Promise<EngineModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "generate.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<EngineModule>;
  return importer(href);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to restore a project." }, { status: 401 });
    const body = await request.json();
    const { restorePage } = await loadEngine();
    return NextResponse.json(await restorePage(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Restore failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}