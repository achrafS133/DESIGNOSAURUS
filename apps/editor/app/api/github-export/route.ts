import { NextResponse } from "next/server";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GitHubModule = {
  pushExportToGitHub: (input: unknown) => Promise<{ url: string; owner: string; repo: string }>;
};

async function loadGitHubExport(): Promise<GitHubModule> {
  const href = pathToFileURL(path.join(process.cwd(), "server", "github-export.mjs")).href;
  const importer = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<GitHubModule>;
  return importer(href);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pushExportToGitHub } = await loadGitHubExport();
    return NextResponse.json(await pushExportToGitHub(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "GitHub export failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}