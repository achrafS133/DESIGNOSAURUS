"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

type Mode = "login" | "signup";

export function AuthForm({ mode, nextPath = "/" }: { mode: Mode; nextPath?: string }) {
  const router = useRouter();
  const destination = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        router.push(destination);
        router.refresh();
        return;
      }
      const { error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) throw signUpError;
      setMessage("Account created. You can sign in now.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="brand">
          <strong>DESIGNOSAURUS</strong>
          <span>{mode === "login" ? "Sign in" : "Create account"}</span>
        </div>
        <label>
          Email
          <input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} minLength={6} required />
        </label>
        {error ? <p className="error">{error}</p> : null}
        {message ? <p className="note">{message}</p> : null}
        <button type="submit" className="export auth-submit" disabled={busy}>{busy ? "Working…" : mode === "login" ? "Sign in" : "Sign up"}</button>
        <p className="note">
          {mode === "login" ? (
            <>No account? <Link href="/signup">Create one</Link></>
          ) : (
            <>Already registered? <Link href="/login">Sign in</Link></>
          )}
        </p>
      </form>
    </div>
  );
}