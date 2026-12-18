"use client";

import NoFapTracker from "../components/NoFapTracker";

export default function NoFapPage() {
  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">NoFap</h2>
        <p className="mt-2 text-zinc-400">Keep the streak. Rank up over the year.</p>
      </header>

      <div className="mx-auto max-w-xl">
        <NoFapTracker />
      </div>
    </main>
  );
}
