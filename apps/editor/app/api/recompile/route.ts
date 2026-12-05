import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RecompileModule = {
  recompilePage: (input: unknown) => Promise<unknown>;
};

async function loadEngine(): Promise<RecompileModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "generate.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<RecompileModule>;
  return importer(href);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { recompilePage } = await loadEngine();
    return NextResponse.json(await recompilePage(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Recompile failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}