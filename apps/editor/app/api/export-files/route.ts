import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ExportModule = {
  buildExportFiles: (result: Record<string, unknown>, useComponents?: boolean) => Record<string, string>;
};

async function loadExportBundle(): Promise<ExportModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "export-bundle.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<ExportModule>;
  return importer(href);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { buildExportFiles } = await loadExportBundle();
    const files = buildExportFiles(body.result, body.useComponents === true);
    return NextResponse.json({ files });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Export bundle failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}