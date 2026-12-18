"use client";

import ActivityCalendar from "../components/ActivityCalendar";
import Reports from "../components/Reports";

export default function ReportsPage() {
  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Reports</h2>
        <p className="mt-2 text-zinc-400">
          Weekly screen time and your activity calendar.
        </p>
      </header>

      <div className="space-y-8">
        <Reports />
        <ActivityCalendar />
      </div>
    </main>
  );
}
