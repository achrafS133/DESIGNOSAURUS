import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";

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
  try {
    const body = await request.json();
    const { generatePage } = await loadGenerator();
    return NextResponse.json(await generatePage(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
