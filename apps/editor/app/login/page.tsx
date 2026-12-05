import { AuthForm } from "../components/auth-form";

type SearchParams = Promise<{ next?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : "/";
  return <AuthForm mode="login" nextPath={nextPath} />;
}