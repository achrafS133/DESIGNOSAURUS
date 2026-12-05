import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INDUSTRIES = new Set(["fintech", "healthtech", "devtools", "ecommerce"]);
const MODES = new Set(["light", "dark"]);

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { data, error } = await supabase
    .from("projects")
    .select("id, title, prompt, industry, mode, use_components, created_at")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const industry = body.industry;
  const mode = body.mode;
  const source = typeof body.source === "string" ? body.source : "";
  const use_components = body.use_components === true;
  const document = body.document ?? null;

  if (!title || title.length > 120) return NextResponse.json({ error: "Enter a project title up to 120 characters." }, { status: 400 });
  if (!prompt || prompt.length > 500) return NextResponse.json({ error: "Prompt must be 1 to 500 characters." }, { status: 400 });
  if (!INDUSTRIES.has(industry) || !MODES.has(mode)) return NextResponse.json({ error: "Invalid industry or mode." }, { status: 400 });
  if (!source.trim()) return NextResponse.json({ error: "Validated source is required." }, { status: 400 });

  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: user.id,
      title,
      prompt,
      industry,
      mode,
      source,
      use_components,
      document
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ id: data.id });
}