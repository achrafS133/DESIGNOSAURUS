import { NextResponse } from "next/server";
import { loadEngine } from "../engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const { loadPreviewTheme } = await loadEngine();
    return NextResponse.json(await loadPreviewTheme({
      industry: url.searchParams.get("industry") ?? undefined,
      mode: url.searchParams.get("mode") ?? undefined
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Theme failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
