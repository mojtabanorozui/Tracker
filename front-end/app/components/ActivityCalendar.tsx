"use client";

import { useEffect, useState } from "react";
import { useTasks } from "../lib/useTasks";

interface DailyRecord {
  date: string;
  totalSeconds: number;
  apps: {
    name: string;
    seconds: number;
  }[];
}

interface AppUsage {
  id: number;
  name: string;
  totalSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatTaskTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m ${remainingSeconds}s`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;

  return `${remainingSeconds}s`;
}

function formatClock(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ActivityCalendar() {
  const { taskHistory, focusSessions, carryTask } = useTasks();

  const [currentMonth, setCurrentMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [todayKey, setTodayKey] = useState("");

  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [apps, setApps] = useState<AppUsage[]>([]);
  const [now, setNow] = useState(0);

  useEffect(() => {
    function loadData() {
      const today = new Date();

      setCurrentMonth((month) => month || today);
      setSelectedDate((date) => date || getDateKey(today));
      setTodayKey(getDateKey(today));
      setNow(Date.now());

      try {
        const savedHistory = localStorage.getItem("screenTimeHistory");
        const savedApps = localStorage.getItem("screenTimeApps");

        setHistory(savedHistory ? JSON.parse(savedHistory) : []);
        setApps(savedApps ? JSON.parse(savedApps) : []);
      } catch (error) {
        console.error("Could not load calendar data:", error);
      }
    }

    loadData();

    const interval = setInterval(loadData, 2000);

    return () => clearInterval(interval);
  }, []);

  if (!currentMonth || !todayKey) {
    return (
      <section className="rounded-2xl border border-[#292938] bg-[#14141e] p-6 text-sm text-zinc-400">
        Loading calendar...
      </section>
    );
  }

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startingDay = (firstDay.getDay() + 6) % 7;

  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedTasks = taskHistory[selectedDate] ?? [];

  const completedCount = selectedTasks.filter((task) => task.completed).length;
  const pendingCount = selectedTasks.length - completedCount;

  const completionPercent =
    selectedTasks.length === 0
      ? 0
      : Math.round((completedCount / selectedTasks.length) * 100);

  function getTaskSeconds(task: {
    totalSeconds?: number;
    startedAt?: number | null;
  }) {
    const savedSeconds = task.totalSeconds ?? 0;

    const runningSeconds =
      selectedDate === todayKey && task.startedAt
        ? Math.max(0, Math.floor((now - task.startedAt) / 1000))
        : 0;

    return savedSeconds + runningSeconds;
  }

  const totalFocusTime = selectedTasks.reduce(
    (total, task) => total + getTaskSeconds(task),
    0,
  );

  const selectedSessions = [...(focusSessions[selectedDate] ?? [])].sort(
    (a, b) => a.startedAt - b.startedAt,
  );

  const sessionFocusTime = selectedSessions.reduce(
    (total, session) => total + session.durationSeconds,
    0,
  );

  const selectedHistory = history.find(
    (record) => record.date === selectedDate,
  );

  const selectedApps =
    selectedDate === todayKey
      ? apps.map((app) => ({
          name: app.name,
          seconds:
            app.totalSeconds +
            (app.isRunning && app.startedAt !== null
              ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
              : 0),
        }))
      : selectedHistory?.apps || [];

  const selectedScreenTime = selectedApps.reduce(
    (total, app) => total + app.seconds,
    0,
  );

  const hasActivity =
    selectedTasks.length > 0 ||
    selectedScreenTime > 0 ||
    selectedSessions.length > 0;

  function previousMonth() {
    setCurrentMonth(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentMonth(new Date(year, month + 1, 1));
  }

  function getDayActivity(day: number) {
    const dateKey = getDateKey(new Date(year, month, day));

    const taskCount = (taskHistory[dateKey] ?? []).filter(
      (task) => task.completed,
    ).length;

    const screenTime =
      dateKey === todayKey
        ? apps.reduce(
            (total, app) =>
              total +
              app.totalSeconds +
              (app.isRunning && app.startedAt !== null
                ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
                : 0),
            0,
          )
        : history
            .filter((record) => record.date === dateKey)
            .reduce((total, record) => total + record.totalSeconds, 0);

    const focusTime = (taskHistory[dateKey] ?? []).reduce(
      (total, task) => total + (task.totalSeconds ?? 0),
      0,
    );

    const hasSessions = (focusSessions[dateKey] ?? []).length > 0;

    return {
      active: taskCount > 0 || screenTime > 0 || focusTime > 0 || hasSessions,
    };
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#292938] bg-[#14141e] text-white shadow-sm">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </div>

            <div>
              <h2 className="text-base font-semibold">Activity calendar</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Your daily consistency at a glance.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setCurrentMonth(new Date());
            setSelectedDate(todayKey);
          }}
          className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-300 transition hover:border-violet-400/40 hover:bg-violet-500/20"
        >
          Go to today
        </button>
      </div>

      <div className="p-4 sm:p-6">
        {/* MONTH NAVIGATION */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={previousMonth}
            aria-label="Previous month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292938] bg-[#191923] text-lg text-zinc-400 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
          >
            ←
          </button>

          <div className="text-center">
            <h3 className="text-base font-bold text-white sm:text-lg">
              {currentMonth.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            <p className="mt-0.5 text-[10px] text-zinc-600">
              Select a day to view your activity
            </p>
          </div>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#292938] bg-[#191923] text-lg text-zinc-400 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
          >
            →
          </button>
        </div>

        {/* CALENDAR */}
        <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div
              key={day}
              className="py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-zinc-600 sm:text-xs"
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            const dateKey = getDateKey(new Date(year, month, day));
            const dayActivity = getDayActivity(day);

            const isToday = dateKey === todayKey;
            const isSelected = dateKey === selectedDate;

            return (
              <button
                type="button"
                key={dateKey}
                onClick={() => setSelectedDate(dateKey)}
                aria-label={`${dateKey}${dayActivity.active ? ", active day" : ""}`}
                aria-pressed={isSelected}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-xs font-medium transition-all sm:text-sm ${
                  isSelected
                    ? "border-violet-400/50 bg-violet-600 text-white shadow-lg shadow-violet-900/30"
                    : dayActivity.active
                      ? "border-emerald-500/15 bg-emerald-500/[0.08] text-emerald-300 hover:border-emerald-500/30 hover:bg-emerald-500/[0.15]"
                      : "border-transparent bg-[#191923] text-zinc-500 hover:border-zinc-700 hover:bg-[#20202c]"
                } ${
                  isToday && !isSelected
                    ? "ring-1 ring-inset ring-violet-500"
                    : ""
                }`}
              >
                <span>{day}</span>

                {dayActivity.active && (
                  <span
                    className={`mt-1 h-1 w-1 rounded-full sm:h-1.5 sm:w-1.5 ${
                      isSelected ? "bg-white" : "bg-emerald-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* LEGEND */}
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span className="h-2.5 w-2.5 rounded bg-emerald-500/50" />
            Active day
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span className="h-2.5 w-2.5 rounded bg-[#292938]" />
            No activity
          </div>

          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <span className="h-2.5 w-2.5 rounded border border-violet-500" />
            Today
          </div>
        </div>

        {/* SELECTED DAY */}
        <div className="mt-7 overflow-hidden rounded-2xl border border-[#292938] bg-[#191923]">
          <div className="border-b border-white/[0.06] p-4 sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-400">
              Selected day
            </p>

            <h3 className="mt-2 text-base font-bold text-white sm:text-lg">
              {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                "en-US",
                {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                },
              )}
            </h3>
          </div>

          {/* DAILY STATS */}
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-5">
            <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.04] p-3 sm:p-4">
              <p className="text-[11px] text-zinc-500">Completed tasks</p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-400">
                {completedCount}
              </p>
            </div>

            <div className="rounded-xl border border-violet-500/10 bg-violet-500/[0.04] p-3 sm:p-4">
              <p className="text-[11px] text-zinc-500">Screen time</p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-violet-400">
                {formatTime(selectedScreenTime)}
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/10 bg-sky-500/[0.04] p-3 sm:col-span-2 sm:p-4 lg:col-span-1">
              <p className="text-[11px] text-zinc-500">Focus time</p>
              <p className="mt-2 text-xl font-bold tabular-nums text-sky-400">
                {formatTaskTime(totalFocusTime)}
              </p>
              <p className="mt-1 text-[10px] text-zinc-600">
                {selectedSessions.length} focus sessions
              </p>
            </div>
          </div>

          {/* DAILY TASKS */}
          <div className="mx-4 border-t border-white/[0.06] py-5 sm:mx-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-zinc-200">
                  Daily tasks
                </h4>
                <p className="mt-1 text-[10px] text-zinc-600">
                  Your progress for this day
                </p>
              </div>

              <span className="text-sm font-bold tabular-nums text-violet-400">
                {completionPercent}%
              </span>
            </div>

            <div
              className="mb-4 h-2 overflow-hidden rounded-full bg-white/[0.06]"
              role="progressbar"
              aria-label="Daily task completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercent}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            <div className="mb-4 flex flex-wrap gap-4 text-[11px]">
              <span className="text-emerald-400">
                Completed: {completedCount}
              </span>
              <span className="text-amber-400">Pending: {pendingCount}</span>
              <span className="text-zinc-500">
                Total: {selectedTasks.length}
              </span>
            </div>

            {selectedTasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-700/70 p-5 text-center text-xs text-zinc-500">
                No tasks recorded for this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.04] bg-[#14141e] p-3 transition hover:border-white/[0.08]"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          task.completed
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {task.completed ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            className="h-3 w-3"
                          >
                            <path d="m5 12 4 4L19 6" />
                          </svg>
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`break-words text-sm ${
                            task.completed
                              ? "text-zinc-500 line-through"
                              : "text-zinc-200"
                          }`}
                        >
                          {task.title}
                        </p>

                        <div className="mt-1.5 flex flex-wrap items-center gap-3">
                          <span
                            className={`text-[10px] ${
                              task.completed
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }`}
                          >
                            {task.completed ? "Completed" : "Pending"}
                          </span>

                          <span className="text-[10px] text-sky-400">
                            ⏱ {formatTaskTime(getTaskSeconds(task))}
                          </span>
                        </div>
                      </div>
                    </div>

                    {!task.completed && selectedDate < todayKey && (
                      <button
                        type="button"
                        onClick={() => carryTask(selectedDate, task.id)}
                        className="rounded-lg border border-violet-500/15 bg-violet-500/10 px-3 py-2 text-[11px] font-medium text-violet-300 transition hover:border-violet-500/30 hover:bg-violet-500/20"
                      >
                        Copy to today
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* FOCUS SESSION HISTORY */}
          <div className="mx-4 border-t border-white/[0.06] py-5 sm:mx-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-zinc-200">
                  Focus sessions
                </h4>
                <p className="mt-1 text-[10px] text-zinc-600">
                  Your recorded focus periods
                </p>
              </div>

              <span className="rounded-lg border border-sky-500/10 bg-sky-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-sky-400">
                Total: {formatTaskTime(sessionFocusTime)}
              </span>
            </div>

            {selectedSessions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-700/70 p-5 text-center text-xs text-zinc-500">
                No focus sessions recorded for this day.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedSessions.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-xl border border-white/[0.04] bg-[#14141e] p-4 transition hover:border-sky-500/15"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-zinc-200">
                          {session.taskTitle}
                        </p>

                        <p className="mt-2 text-[10px] text-zinc-500">
                          {formatClock(session.startedAt)} –{" "}
                          {formatClock(session.endedAt)}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-lg bg-sky-500/10 px-3 py-2 text-xs font-semibold tabular-nums text-sky-400">
                        {formatTaskTime(session.durationSeconds)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* APP ACTIVITY */}
          {selectedApps.length > 0 && (
            <div className="mx-4 border-t border-white/[0.06] py-5 sm:mx-5">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-zinc-200">
                  App activity
                </h4>
                <p className="mt-1 text-[10px] text-zinc-600">
                  Time spent in each application
                </p>
              </div>

              <div className="space-y-3">
                {selectedApps.map((app) => (
                  <div
                    key={app.name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-zinc-400">{app.name}</span>
                    <span className="font-medium tabular-nums text-zinc-200">
                      {formatTime(app.seconds)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasActivity && totalFocusTime === 0 && (
            <p className="px-5 pb-5 text-center text-xs text-zinc-500">
              No activity recorded for this day yet. Every new day is another
              opportunity.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
