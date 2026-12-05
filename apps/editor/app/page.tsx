import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { Editor } from "./editor";

type SearchParams = Promise<{ project?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  let initialProject = null;
  if (typeof params.project === "string" && params.project) {
    const { data } = await supabase
      .from("projects")
      .select("id, title, prompt, industry, mode, source, use_components, document")
      .eq("id", params.project)
      .maybeSingle();
    if (data) initialProject = data;
  }

  return <Editor userEmail={user.email ?? "Signed in"} initialProject={initialProject} />;
}