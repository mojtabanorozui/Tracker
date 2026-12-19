"use client";

import NoFapTracker from "../components/NoFapTracker";

export default function NoFapPage() {
  return (
    <main className="min-h-screen p-6 md:p-10">
      <header className="mb-10">
        <div className="mb-3 flex items-center gap-2">
          <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-400">
            Discipline tracker
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
          NoFap
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400 md:text-base">
          Build discipline, stay consistent, and earn your rank one day at a
          time.
        </p>
      </header>

      <section className="mx-auto w-full max-w-2xl">
        <NoFapTracker />
      </section>

      <footer className="mx-auto mt-8 max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 text-center">
        <p className="text-sm font-medium text-zinc-300">
          Progress over perfection.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          One day at a time. Keep moving forward.
        </p>
      </footer>
    </main>
  );
}
