"use client";

import { useState } from "react";
import { DomFace } from "@/components/Emblems";

/** If anything crashes, offer a way back instead of a blank page. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [confirming, setConfirming] = useState(false);

  const resetProgress = () => {
    try {
      localStorage.removeItem("domain-progress-v1");
    } catch {
      // Storage blocked: a reload is still the best we can do.
    }
    // A full reload on purpose (not router.push): it also clears the game's
    // in-memory state, which is what may have crashed.
    window.location.assign(window.location.origin);
  };

  return (
    <main className="blueprint flex min-h-screen items-center justify-center px-4 py-12 text-ink-100">
      <div className="panel w-full max-w-md px-7 py-8 text-center">
        <div className="flex justify-center">
          <DomFace size={64} />
        </div>
        <h1 className="title-inscription mt-3 text-[32px] leading-tight">Dom tripped over something</h1>
        <p className="mt-2 font-semibold text-ink-300">Something went wrong while loading the game. Trying again usually fixes it.</p>
        {error.digest && <p className="mt-2 font-mono text-[12px] text-ink-500">Error {error.digest}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button className="btn btn-primary" onClick={reset}>
            Try again
          </button>
          {!confirming ? (
            <button className="btn btn-ghost" onClick={() => setConfirming(true)}>
              Reset my progress
            </button>
          ) : (
            <button className="btn btn-ghost border-blood-400!" onClick={resetProgress}>
              Yes, erase my progress
            </button>
          )}
        </div>
        {confirming && <p className="mt-3 text-[13px] font-semibold text-blood-400">This clears your levels, XP and streak in this browser.</p>}
      </div>
    </main>
  );
}
