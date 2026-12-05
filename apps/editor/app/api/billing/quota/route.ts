import { NextResponse } from "next/server";
import { readQuota } from "../../../../lib/billing/quota";
import { createClient } from "../../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    return NextResponse.json(await readQuota(supabase));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not read the plan.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
