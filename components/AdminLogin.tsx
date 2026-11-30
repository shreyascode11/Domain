"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { checkAdmin, useAdminStore } from "@/lib/store";
import { DomFace } from "./Emblems";
import { IconArrow, IconLock, IconMap } from "./Icons";

/** Sign in as admin to open every level in this browser. */
export function AdminLogin() {
  const admin = useAdminStore((s) => s.admin);
  const checked = useAdminStore((s) => s.checked);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { admin?: boolean; error?: string };
      if (!res.ok || !data.admin) {
        setError(data.error ?? "Couldn't sign in.");
      } else {
        setPassword("");
        await checkAdmin(true);
      }
    } catch {
      setError("Couldn't reach the server.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    await fetch("/api/admin", { method: "DELETE" }).catch(() => null);
    await checkAdmin(true);
    setBusy(false);
  };

  return (
    <main className="blueprint flex min-h-screen items-center justify-center px-4 py-12 text-ink-100">
      <div className="panel rise-in w-full max-w-md px-7 py-8">
        <div className="flex items-center gap-3">
          <DomFace size={44} />
          <div>
            <div className="hud-label text-[12px] text-grape-300">Admin</div>
            <h1 className="title-inscription text-[30px] leading-none">DOMAIN</h1>
          </div>
        </div>

        {!checked ? (
          <p className="mt-6 font-semibold text-ink-300">Checking your session…</p>
        ) : admin ? (
          <div className="mt-6">
            <div className="rounded-2xl border-2 border-jade-400/40 bg-jade-500/10 px-4 py-3 font-semibold text-jade-400">
              You&apos;re signed in. Every level is unlocked in this browser.
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/play" className="btn btn-primary">
                Play any level <IconArrow size={16} />
              </Link>
              <Link href="/#map" className="btn btn-ghost">
                <IconMap size={15} /> Open the map
              </Link>
            </div>
            <p className="mt-4 text-[13.5px] font-semibold text-ink-400">
              Jump straight to a level with <code className="code-chip">/play?level=57</code>.
            </p>
            <button onClick={signOut} disabled={busy} className="btn btn-ghost btn-sm mt-6">
              Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-6">
            <label htmlFor="admin-password" className="font-display text-[16px] font-semibold text-white">
              Password
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-2xl border-2 border-ink-600 bg-ink-950 px-3 focus-within:border-teal-400">
              <IconLock size={16} className="text-ink-400" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 min-w-0 flex-1 bg-transparent font-semibold text-white outline-none placeholder:text-ink-500"
                placeholder="Admin password"
              />
            </div>
            {error && (
              <p role="alert" className="mt-3 rounded-xl border-2 border-blood-400/40 bg-blood-600/15 px-3 py-2 text-[14px] font-semibold text-blood-400">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy || !password} className="btn btn-primary mt-5 w-full">
              {busy ? "Checking…" : "Sign in"}
            </button>
            <p className="mt-4 text-[13px] font-semibold text-ink-500">Unlocks every level for review. Your saved progress isn&apos;t changed.</p>
          </form>
        )}
      </div>
    </main>
  );
}
