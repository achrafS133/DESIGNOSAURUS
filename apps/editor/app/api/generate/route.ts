import { NextResponse } from "next/server";
import { loadEngine } from "../engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { generatePage } = await loadEngine();
    return NextResponse.json(await generatePage(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
