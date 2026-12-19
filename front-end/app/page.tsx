"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useGoals } from "./lib/useGoals";
import { useTasks } from "./lib/useTasks";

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
  if (score === 0) return "bg-zinc-800";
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
        // Today's screen time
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

        // Task activity: object indexed by date
        const savedActivity = localStorage.getItem("daytrack_activity");

        const activityRecords: ActivityData = savedActivity
          ? JSON.parse(savedActivity)
          : {};

        // Historical screen time
        const savedHistory = localStorage.getItem("screenTimeHistory");

        const screenHistory: DailyRecord[] = savedHistory
          ? JSON.parse(savedHistory)
          : [];

        const activityMap = new Map<string, ActivityDay>();

        // Read task activity
        Object.entries(activityRecords).forEach(([date, record]) => {
          if (!record || typeof record !== "object") return;

          activityMap.set(date, {
            date,
            tasks: Number(record.completedTasks) || 0,
            screenMinutes: 0,
            score: 0,
          });
        });

        // Read screen-time history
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

        // Generate the last 182 days
        const days: ActivityDay[] = [];

        for (let i = 181; i >= 0; i--) {
          const date = new Date();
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

  // Build calendar grid
  const firstDay = activity[0]
    ? new Date(`${activity[0].date}T12:00:00`)
    : new Date();

  const paddingDays = firstDay.getDay();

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
    },
    {
      label: "Goals completed",
      value: `${completedGoals}/${goals.length}`,
      detail: "Your personal goals",
      href: "/goals",
      icon: "◎",
      color: "text-violet-400",
    },
    {
      label: "Screen time",
      value: screenTimeLabel,
      detail: "Tracked today",
      href: "/screen-time",
      icon: "◷",
      color: "text-sky-400",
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
    <main className="space-y-8 pb-10">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-400">{todayLabel}</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your daily overview
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Small steps. Consistent progress.
          </p>
        </div>

        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          + Add a task
        </Link>
      </header>

      {/* Daily progress */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#211632] via-[#17131f] to-[#121117] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-600/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              TODAY&apos;S PROGRESS
            </div>

            <h2 className="mt-5 text-5xl font-bold tracking-tight text-white">
              {progress}
              <span className="text-3xl text-violet-400">%</span>
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              {completedTasks} of {totalTasks} tasks completed today.
            </p>

            <div className="mt-6 h-2 max-w-lg overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-zinc-500">
              {pendingTasks === 0 && totalTasks > 0
                ? "Everything on your task list is complete. Nice work!"
                : "Keep going. Every completed task counts."}
            </p>
          </div>

          <div className="flex items-center justify-center sm:pr-6">
            <div className="relative flex h-32 w-32 items-center justify-center">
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

              <span className="absolute text-2xl font-bold text-violet-200">
                {progress}%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:border-violet-500/40 hover:bg-violet-500/[0.04]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <span className={`text-lg ${stat.color}`}>{stat.icon}</span>
            </div>

            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {stat.value}
            </p>

            <p className="mt-1 text-xs text-zinc-500">{stat.detail}</p>
          </Link>
        ))}
      </section>

      {/* Activity heatmap */}
      <section className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Your activity</h2>

            <p className="mt-1 text-sm text-zinc-500">
              Six months of showing up for yourself.
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-2">
            <p className="text-lg font-bold text-violet-300">{activeDays}</p>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500">
              Active days
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto pb-3">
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

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-zinc-500">
            {selectedDay ? (
              <>
                <span className="text-violet-300">{selectedDay.date}</span>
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
              "bg-zinc-800",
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

      {/* Workspace */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Your workspace</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Everything you need to stay on track.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {workspace.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 transition hover:border-violet-500/40 hover:bg-violet-500/[0.04]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-xl font-semibold text-violet-400 transition group-hover:bg-violet-500/20">
                {item.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-zinc-500">{item.description}</p>
              </div>

              <span className="text-zinc-600 transition group-hover:translate-x-1 group-hover:text-violet-400">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="pb-2 text-center">
        <p className="text-xs text-zinc-600">
          DayTrack · Build better days, one day at a time.
        </p>
      </footer>
    </main>
  );
}
