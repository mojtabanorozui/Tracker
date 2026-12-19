"use client";

import ActivityCalendar from "../components/ActivityCalendar";
import Reports from "../components/Reports";

export default function ReportsPage() {
  return (
    <main className="min-h-screen p-5 md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              Performance & Insights
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Reports
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400 md:text-base">
            Review your weekly performance, understand your habits, and see how
            consistently you're showing up.
          </p>
        </header>

        <div className="space-y-8">
          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">Weekly overview</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Your progress and screen-time statistics.
              </p>
            </div>

            <Reports />
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">
                Activity calendar
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Your consistency and daily activity history.
              </p>
            </div>

            <ActivityCalendar />
          </section>
        </div>
      </div>
    </main>
  );
}
