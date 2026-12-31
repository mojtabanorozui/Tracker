"use client";

import ScreenTimeTracker from "../components/ScreenTimeTracker";

export default function ScreenTimePage() {
  return (
    <main className="min-h-screen p-5 md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              Personal Analytics
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Screen Time
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 md:text-base">
            Understand your digital habits. Track your time, monitor app usage,
            and take control of your attention.
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 md:p-6">
          <ScreenTimeTracker />
        </section>

        <footer className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Your screen-time data is securely synced with your account.
        </footer>
      </div>
    </main>
  );
}
