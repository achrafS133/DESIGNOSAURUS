"use client";

import Link from "next/link";
import { signOut } from "../auth/actions";

export function UserMenu({ email }: { email: string }) {
  return (
    <div className="user-menu">
      <Link href="/dashboard">Projects</Link>
      <span className="user-email" title={email}>{email}</span>
      <form action={signOut}>
        <button type="submit">Log out</button>
      </form>
    </div>
  );
}