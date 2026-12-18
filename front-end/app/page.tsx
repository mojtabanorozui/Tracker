"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import StatCard from "./components/StatCard";
import { useGoals } from "./lib/useGoals";
import { useTasks } from "./lib/useTasks";

interface StoredApp {
  totalSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
}

function formatScreenTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

export default function Home() {
  const { completedTasks, totalTasks, pendingTasks, dailyProgress } =
    useTasks();

  const { completedGoals, goals } = useGoals();

  const [todayLabel, setTodayLabel] = useState("Today");
  const [screenTimeLabel, setScreenTimeLabel] = useState("0h 0m");

  useEffect(() => {
    setTodayLabel(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    );

    function readScreenTime() {
      try {
        const savedApps = localStorage.getItem("screenTimeApps");
        const apps: StoredApp[] = savedApps ? JSON.parse(savedApps) : [];
        const now = Date.now();

        const totalSeconds = apps.reduce((total, app) => {
          const extra =
            app.isRunning && app.startedAt !== null
              ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
              : 0;

          return total + (app.totalSeconds || 0) + extra;
        }, 0);

        setScreenTimeLabel(formatScreenTime(totalSeconds));
      } catch (error) {
        console.error("Could not load screen time:", error);
      }
    }

    readScreenTime();

    const interval = setInterval(readScreenTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const progressColor =
    dailyProgress < 40
      ? "bg-red-500"
      : dailyProgress < 80
        ? "bg-yellow-500"
        : "bg-green-500";

  return (
    <>
      <main className="min-h-screen bg-zinc-950 p-6 text-white md:p-10">
        {/* Header */}
        <header className="mb-10">
          <p className="text-sm text-zinc-400">{todayLabel}</p>

          <h2 className="mt-2 text-3xl font-bold">Welcome back!</h2>

          <p className="mt-2 text-zinc-400">Let's make today productive.</p>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Tasks completed"
            value={`${completedTasks} / ${totalTasks}`}
          />

          <StatCard title="Pending tasks" value={String(pendingTasks)} />

          <StatCard title="Screen time" value={screenTimeLabel} />

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">Daily Progress</p>

            <h3 className="mt-3 text-3xl font-bold">{dailyProgress}%</h3>

            <div className="mt-4 h-2 w-full rounded-full bg-zinc-700">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${progressColor}`}
                style={{ width: `${dailyProgress}%` }}
              />
            </div>
          </div>
        </section>

        {/* Dashboard Sections */}
        <section className="mt-10">
          <div className="mb-5">
            <h3 className="text-xl font-semibold">Your Workspace</h3>

            <p className="mt-1 text-sm text-zinc-500">
              Quick access to your productivity tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              href="/tasks"
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-blue-500"
            >
              <p className="text-sm text-zinc-400">Tasks</p>

              <h3 className="mt-2 text-xl font-semibold">
                {pendingTasks} still open
              </h3>

              <p className="mt-3 text-sm text-blue-400">Manage your tasks →</p>
            </Link>

            <Link
              href="/goals"
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-blue-500"
            >
              <p className="text-sm text-zinc-400">Goals</p>

              <h3 className="mt-2 text-xl font-semibold">
                {completedGoals} / {goals.length} completed
              </h3>

              <p className="mt-3 text-sm text-blue-400">View your goals →</p>
            </Link>

            <Link
              href="/screen-time"
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-blue-500"
            >
              <p className="text-sm text-zinc-400">Screen Time</p>

              <h3 className="mt-2 text-xl font-semibold">
                {screenTimeLabel} today
              </h3>

              <p className="mt-3 text-sm text-blue-400">Track usage →</p>
            </Link>

            <Link
              href="/reports"
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-blue-500"
            >
              <p className="text-sm text-zinc-400">Reports</p>

              <h3 className="mt-2 text-xl font-semibold">
                Calendar and weekly stats
              </h3>

              <p className="mt-3 text-sm text-blue-400">View reports →</p>
            </Link>

            <Link
              href="/nofap"
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-blue-500"
            >
              <p className="text-sm text-zinc-400">NoFap</p>

              <h3 className="mt-2 text-xl font-semibold">Check your streak</h3>

              <p className="mt-3 text-sm text-blue-400">View your progress →</p>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
