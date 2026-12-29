"use client";
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import StreakCard from "../components/StreakCard";
import XPCard from "../components/XPCard";

import { useGoals } from "../lib/useGoals";
import { useTasks } from "../lib/useTasks";

interface StoredApp {
  totalSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
}

interface ActivityRecord {
  completedTasks: number;
  totalTasks: number;
}

type ActivityData = Record<string, ActivityRecord>;

interface DailyRecord {
  date: string;
  totalSeconds: number;
  apps?: {
    name: string;
    seconds: number;
  }[];
}

interface ActivityDay {
  date: string;
  tasks: number;
  screenMinutes: number;
  score: number;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatScreenTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

function getActivityColor(score: number) {
  if (score === 0) return "bg-[#252535]";
  if (score <= 1) return "bg-violet-950";
  if (score <= 3) return "bg-violet-800";
  if (score <= 5) return "bg-violet-600";

  return "bg-violet-400";
}

export default function Home() {
  const { completedTasks, totalTasks, pendingTasks, dailyProgress } =
    useTasks();

  const { completedGoals, goals } = useGoals();

  const [todayLabel, setTodayLabel] = useState("Today");
  const [screenTimeLabel, setScreenTimeLabel] = useState("0h 0m");
  const [activity, setActivity] = useState<ActivityDay[]>([]);
  const [selectedDay, setSelectedDay] = useState<ActivityDay | null>(null);

  useEffect(() => {
    function readDashboardData() {
      const now = new Date();

      setTodayLabel(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        }),
      );

      try {
        const savedApps = localStorage.getItem("screenTimeApps");
        const apps: StoredApp[] = savedApps ? JSON.parse(savedApps) : [];

        const totalSeconds = apps.reduce((total, app) => {
          const extra =
            app.isRunning && app.startedAt !== null
              ? Math.max(0, Math.floor((Date.now() - app.startedAt) / 1000))
              : 0;

          return total + (app.totalSeconds || 0) + extra;
        }, 0);

        setScreenTimeLabel(formatScreenTime(totalSeconds));

        const savedActivity = localStorage.getItem("daytrack_activity");

        const activityRecords: ActivityData = savedActivity
          ? JSON.parse(savedActivity)
          : {};

        const savedHistory = localStorage.getItem("screenTimeHistory");

        const screenHistory: DailyRecord[] = savedHistory
          ? JSON.parse(savedHistory)
          : [];

        const activityMap = new Map<string, ActivityDay>();

        Object.entries(activityRecords).forEach(([date, record]) => {
          if (!record || typeof record !== "object") return;

          activityMap.set(date, {
            date,
            tasks: Number(record.completedTasks) || 0,
            screenMinutes: 0,
            score: 0,
          });
        });

        screenHistory.forEach((record) => {
          if (!record?.date) return;

          const existing = activityMap.get(record.date) || {
            date: record.date,
            tasks: 0,
            screenMinutes: 0,
            score: 0,
          };

          existing.screenMinutes = Math.floor(
            (Number(record.totalSeconds) || 0) / 60,
          );

          activityMap.set(record.date, existing);
        });

        const days: ActivityDay[] = [];

        for (let i = 181; i >= 0; i--) {
          const date = new Date(now);
          date.setHours(12, 0, 0, 0);
          date.setDate(date.getDate() - i);

          const key = dateKey(date);

          const record = activityMap.get(key) || {
            date: key,
            tasks: 0,
            screenMinutes: 0,
            score: 0,
          };

          record.score = record.tasks + Math.floor(record.screenMinutes / 30);

          days.push(record);
        }

        setActivity(days);
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    }

    readDashboardData();

    const interval = setInterval(readDashboardData, 5000);

    return () => clearInterval(interval);
  }, []);

  const progress = Math.min(100, Math.max(0, dailyProgress));
  const activeDays = activity.filter((day) => day.score > 0).length;

  // Avoid generating the current date during rendering.
  const firstDay = activity[0]
    ? new Date(`${activity[0].date}T12:00:00`)
    : null;

  const paddingDays = firstDay ? firstDay.getDay() : 0;

  const calendarCells = [
    ...Array.from({ length: paddingDays }, (_, index) => ({
      empty: true as const,
      id: `empty-${index}`,
    })),
    ...activity.map((day) => ({
      empty: false as const,
      day,
    })),
  ];

  const stats = [
    {
      label: "Tasks completed",
      value: `${completedTasks}/${totalTasks}`,
      detail: `${pendingTasks} remaining`,
      href: "/tasks",
      icon: "✓",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Goals completed",
      value: `${completedGoals}/${goals.length}`,
      detail: "Your personal goals",
      href: "/goals",
      icon: "◎",
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      label: "Screen time",
      value: screenTimeLabel,
      detail: "Tracked today",
      href: "/screen-time",
      icon: "◷",
      color: "text-sky-400",
      bg: "bg-sky-500/10",
    },
  ];

  const workspace = [
    {
      title: "Tasks",
      description: "Plan and complete your daily work",
      href: "/tasks",
      icon: "✓",
    },
    {
      title: "Goals",
      description: "Keep moving toward your bigger goals",
      href: "/goals",
      icon: "◎",
    },
    {
      title: "Screen Time",
      description: "Understand where your time goes",
      href: "/screen-time",
      icon: "◷",
    },
    {
      title: "Reports",
      description: "Review your activity and progress",
      href: "/reports",
      icon: "▥",
    },
    {
      title: "NoFap",
      description: "Track your streak and achievements",
      href: "/nofap",
      icon: "✦",
    },
  ];

  return (
    <main className="mx-auto max-w-[1500px] space-y-7 pb-12">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
            {todayLabel}
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Make today count. Build better habits every day.
          </p>
        </div>

        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition hover:bg-violet-500 hover:shadow-violet-500/25"
        >
          <span className="text-lg leading-none">+</span>
          Add a task
        </Link>
      </header>

      {/* DAILY PROGRESS */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#211638] via-[#171322] to-[#11111a] p-6 shadow-xl shadow-black/10 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-violet-600/15 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-600/[0.08] blur-[80px]" />

        <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.15em] text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              TODAY&apos;S PROGRESS
            </div>

            <h2 className="mt-5 text-5xl font-bold tracking-tight text-white sm:text-6xl">
              {progress}
              <span className="ml-1 text-3xl text-violet-400">%</span>
            </h2>

            <p className="mt-3 text-sm text-zinc-400">
              You completed{" "}
              <span className="font-semibold text-white">
                {completedTasks} of {totalTasks}
              </span>{" "}
              tasks today.
            </p>

            <div className="mt-7 h-2 max-w-lg overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 shadow-[0_0_12px_rgba(167,139,250,0.35)] transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-zinc-500">
              {pendingTasks === 0 && totalTasks > 0
                ? "Everything on your task list is complete. Nice work!"
                : "Keep going. Every completed task counts."}
            </p>
          </div>

          <div className="flex items-center justify-center sm:px-8">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="49"
                  fill="none"
                  stroke="#352747"
                  strokeWidth="8"
                />

                <circle
                  cx="60"
                  cy="60"
                  r="49"
                  fill="none"
                  stroke="#a78bfa"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="307.88"
                  strokeDashoffset={307.88 * (1 - progress / 100)}
                  className="transition-all duration-700"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {progress}%
                </span>

                <span className="mt-1 text-[9px] font-bold uppercase tracking-widest text-violet-300">
                  Complete
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* XP AND STREAK */}
      <section className="grid gap-4 xl:grid-cols-2">
        <XPCard />
        <StreakCard />
      </section>

      {/* STATISTICS */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-white">
            Today at a glance
          </h2>

          <p className="mt-1 text-xs text-zinc-500">
            Your daily performance overview.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-[#292938] bg-[#14141e] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:bg-[#191925]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-400">
                  {stat.label}
                </p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${stat.bg} ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                {stat.value}
              </p>

              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-zinc-500">{stat.detail}</p>

                <span className="text-sm text-zinc-600 transition group-hover:translate-x-1 group-hover:text-violet-400">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ACTIVITY HEATMAP */}
      <section className="rounded-3xl border border-[#292938] bg-[#14141e] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>

              <h2 className="text-base font-semibold text-white">
                Activity overview
              </h2>
            </div>

            <p className="mt-2 text-sm text-zinc-500">
              Six months of showing up for yourself.
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.07] px-4 py-2.5">
            <p className="text-xl font-bold text-violet-300">{activeDays}</p>

            <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">
              Active days
            </p>
          </div>
        </div>

        <div className="mt-7 overflow-x-auto pb-3">
          <div className="min-w-[590px]">
            <div className="mb-3 flex justify-between pl-9 pr-1 text-[10px] text-zinc-500">
              <span>6 months ago</span>
              <span>5 months</span>
              <span>4 months</span>
              <span>3 months</span>
              <span>2 months</span>
              <span>Last month</span>
              <span>Today</span>
            </div>

            <div className="flex gap-3">
              <div className="flex h-[116px] shrink-0 flex-col justify-between py-0.5 text-[10px] text-zinc-500">
                <span>Sun</span>
                <span>Tue</span>
                <span>Thu</span>
                <span>Sat</span>
              </div>

              <div
                className="grid flex-1 grid-flow-col grid-rows-7 gap-1"
                style={{
                  gridAutoColumns: "12px",
                  gridTemplateRows: "repeat(7, 12px)",
                }}
              >
                {calendarCells.map((cell) => {
                  if (cell.empty) {
                    return <div key={cell.id} className="h-3 w-3" />;
                  }

                  const day = cell.day;

                  return (
                    <button
                      key={day.date}
                      type="button"
                      title={`${day.date}: ${day.tasks} tasks, ${day.screenMinutes} minutes tracked`}
                      onClick={() => setSelectedDay(day)}
                      className={`h-3 w-3 rounded-[3px] ${getActivityColor(
                        day.score,
                      )} transition duration-150 hover:scale-125 hover:ring-2 hover:ring-violet-300 ${
                        selectedDay?.date === day.date
                          ? "ring-2 ring-violet-300"
                          : ""
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.05] pt-4">
          <p className="text-xs text-zinc-500">
            {selectedDay ? (
              <>
                <span className="font-medium text-violet-300">
                  {selectedDay.date}
                </span>
                {" · "}
                {selectedDay.tasks} tasks completed
                {" · "}
                {selectedDay.screenMinutes} min tracked
              </>
            ) : (
              "Select a square to see your daily activity."
            )}
          </p>

          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[10px] text-zinc-500">Less</span>

            {[
              "bg-[#252535]",
              "bg-violet-950",
              "bg-violet-800",
              "bg-violet-600",
              "bg-violet-400",
            ].map((color) => (
              <span key={color} className={`h-3 w-3 rounded-[3px] ${color}`} />
            ))}

            <span className="ml-1 text-[10px] text-zinc-500">More</span>
          </div>
        </div>

        <p className="mt-3 text-[10px] text-zinc-600">
          Activity is calculated from completed tasks and tracked screen time.
        </p>
      </section>

      {/* WORKSPACE */}
      <section>
        <div className="mb-5">
          <h2 className="text-base font-semibold text-white">Your workspace</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Everything you need to stay on track.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {workspace.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl border border-[#292938] bg-[#14141e] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:bg-[#191925]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/10 bg-violet-500/[0.08] text-xl font-semibold text-violet-400 transition group-hover:border-violet-500/20 group-hover:bg-violet-500/[0.15]">
                {item.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-zinc-100 transition group-hover:text-violet-300">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  {item.description}
                </p>
              </div>

              <span className="text-zinc-600 transition group-hover:translate-x-1 group-hover:text-violet-400">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.05] pt-5 text-center">
        <p className="text-xs text-zinc-600">
          DayTrack <span className="text-violet-500">·</span> Build better days,
          one day at a time.
        </p>
      </footer>
    </main>
  );
}
