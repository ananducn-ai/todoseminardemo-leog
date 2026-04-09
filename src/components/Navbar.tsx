"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="navbar animate-fade-in">
      <Link href="/" className="logo">
        TickFlow
      </Link>
      <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
        {session ? (
          <>
            <span style={{ color: "var(--text-secondary)" }}>
              Hello, {session.user?.name || "User"}
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="btn btn-secondary"
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-secondary">
              Sign In
            </Link>
            <Link href="/register" className="btn">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
