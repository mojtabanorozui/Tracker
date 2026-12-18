"use client";

import ScreenTimeTracker from "../components/ScreenTimeTracker";

export default function ScreenTimePage() {
  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Screen Time</h2>
        <p className="mt-2 text-zinc-400">Track how long you spend in each app.</p>
      </header>

      <ScreenTimeTracker />
    </main>
  );
}
