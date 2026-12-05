import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { UserMenu } from "../components/user-menu";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, title, industry, mode, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <strong>DESIGNOSAURUS</strong>
          <span>Projects</span>
        </div>
        <div className="topbar-end">
          <Link href="/">Editor</Link>
          <UserMenu email={user.email ?? "Signed in"} />
        </div>
      </header>
      <main className="dashboard">
        <h1>Saved projects</h1>
        {error ? <p className="error">{error.message}</p> : null}
        {!error && (!projects || projects.length === 0) ? (
          <p className="note">No saved projects yet. Generate a page in the editor and choose Save project.</p>
        ) : (
          <ul className="project-list">
            {(projects ?? []).map(project => (
              <li key={project.id}>
                <Link href={`/?project=${project.id}`}>
                  <strong>{project.title}</strong>
                  <span>{project.industry} / {project.mode}</span>
                  <time dateTime={project.created_at}>{new Date(project.created_at).toLocaleString()}</time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}