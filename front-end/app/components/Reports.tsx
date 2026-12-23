"use client";

import { useEffect, useState } from "react";
import { useGoals } from "../lib/useGoals";
import { useTasks } from "../lib/useTasks";
import DailyFocusGoal from "./DailyFocusGoal";

interface AppUsage {
  id: number;
  name: string;
  limit: number;
  totalSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
}

interface DailyRecord {
  date: string;
  totalSeconds: number;
  apps: {
    name: string;
    seconds: number;
  }[];
}

interface ActivityRecord {
  completedTasks: number;
  totalTasks: number;
}

type ActivityData = Record<string, ActivityRecord>;

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) return `${hours}h ${minutes}m`;

  return `${minutes}m`;
}

function formatFocusTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${remainingSeconds}s`;

  return `${remainingSeconds}s`;
}

function getAppSeconds(app: AppUsage, now: number) {
  const extraSeconds =
    app.isRunning && app.startedAt !== null
      ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
      : 0;

  return (app.totalSeconds || 0) + extraSeconds;
}

function formatSessionTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatSessionDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const cardClass = "rounded-2xl border border-[#292938] bg-[#14141e] p-5 md:p-6";

const mutedText = "text-sm text-[#88889a]";

export default function Reports() {
  const { goals, completedGoals } = useGoals();

  const {
    taskHistory,
    focusSessions,
    today: taskToday,
    loaded: tasksLoaded,
  } = useTasks();

  const [apps, setApps] = useState<AppUsage[]>([]);
  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [activity, setActivity] = useState<ActivityData>({});
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "focus" | "screen" | "sessions"
  >("overview");

  useEffect(() => {
    function loadData() {
      try {
        const savedApps = localStorage.getItem("screenTimeApps");
        const savedHistory = localStorage.getItem("screenTimeHistory");
        const savedActivity = localStorage.getItem("daytrack_activity");

        setApps(savedApps ? JSON.parse(savedApps) : []);
        setHistory(savedHistory ? JSON.parse(savedHistory) : []);
        setActivity(savedActivity ? JSON.parse(savedActivity) : {});
      } catch (error) {
        console.error("Could not load reports:", error);
      }

      setNow(Date.now());
      setLoaded(true);
    }

    loadData();

    const interval = setInterval(loadData, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!loaded || !tasksLoaded) {
    return (
      <div className={`${cardClass} text-[#88889a]`}>Loading reports...</div>
    );
  }

  const today = new Date(now);
  const todayKey = taskToday || getDateKey(today);

  // SCREEN TIME STATISTICS

  const todayTotal = apps.reduce(
    (total, app) => total + getAppSeconds(app, now),
    0,
  );

  function getHistoryTotal(date: string) {
    return history
      .filter((record) => record.date === date)
      .reduce((total, record) => total + record.totalSeconds, 0);
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const yesterdayTotal = getHistoryTotal(getDateKey(yesterday));

  const difference = todayTotal - yesterdayTotal;

  const percentageChange =
    yesterdayTotal > 0 ? Math.round((difference / yesterdayTotal) * 100) : null;

  // LAST SEVEN DAYS

  const weekData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getDateKey(date);

    return {
      date: dateKey,
      label: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      seconds: dateKey === todayKey ? todayTotal : getHistoryTotal(dateKey),
      completedTasks: activity[dateKey]?.completedTasks || 0,
      totalTasks: activity[dateKey]?.totalTasks || 0,
    };
  });

  const weeklyTotal = weekData.reduce((total, day) => total + day.seconds, 0);

  const maxDailySeconds = Math.max(...weekData.map((day) => day.seconds), 1);

  // PREVIOUS SEVEN DAYS

  const previousWeek = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (13 - index));

    return activity[getDateKey(date)];
  });

  const previousWeekTotal = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (13 - index));

    return getHistoryTotal(getDateKey(date));
  }).reduce((total, seconds) => total + seconds, 0);

  const weeklyDifference = weeklyTotal - previousWeekTotal;

  // PRODUCTIVITY STATISTICS

  const weeklyCompleted = weekData.reduce(
    (total, day) => total + day.completedTasks,
    0,
  );

  const weeklyTasks = weekData.reduce(
    (total, day) => total + day.totalTasks,
    0,
  );

  const completionRate =
    weeklyTasks > 0 ? Math.round((weeklyCompleted / weeklyTasks) * 100) : 0;

  const bestDay = weekData.reduce((best, day) =>
    day.completedTasks > best.completedTasks ? day : best,
  );

  const maxCompleted = Math.max(
    ...weekData.map((day) => day.completedTasks),
    1,
  );

  const previousCompleted = previousWeek.reduce(
    (total, day) => total + (day?.completedTasks || 0),
    0,
  );

  const productivityDifference = weeklyCompleted - previousCompleted;

  const goalProgress =
    goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0;

  // APP BREAKDOWN

  const appBreakdown = apps
    .map((app) => ({
      name: app.name,
      seconds: getAppSeconds(app, now),
    }))
    .filter((app) => app.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  // FOCUS ANALYTICS

  function getTaskFocusSeconds(
    task: {
      totalSeconds?: number;
      startedAt?: number | null;
    },
    date: string,
  ) {
    const savedSeconds = task.totalSeconds ?? 0;

    const runningSeconds =
      date === todayKey && task.startedAt != null
        ? Math.max(0, Math.floor((now - task.startedAt) / 1000))
        : 0;

    return savedSeconds + runningSeconds;
  }

  function getDailyFocusTime(date: string) {
    const tasks = taskHistory[date] ?? [];

    return tasks.reduce(
      (total, task) => total + getTaskFocusSeconds(task, date),
      0,
    );
  }

  const todayFocusTime = getDailyFocusTime(todayKey);

  const focusWeekData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getDateKey(date);
    const tasks = taskHistory[dateKey] ?? [];

    return {
      date: dateKey,
      label: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      seconds: getDailyFocusTime(dateKey),
      completed: tasks.filter((task) => task.completed).length,
      pending: tasks.filter((task) => !task.completed).length,
      total: tasks.length,
    };
  });

  const weeklyFocusTime = focusWeekData.reduce(
    (total, day) => total + day.seconds,
    0,
  );

  const averageDailyFocus = Math.round(weeklyFocusTime / 7);

  const maxFocusTime = Math.max(...focusWeekData.map((day) => day.seconds), 1);

  const weeklyFocusCompleted = focusWeekData.reduce(
    (total, day) => total + day.completed,
    0,
  );

  const weeklyFocusPending = focusWeekData.reduce(
    (total, day) => total + day.pending,
    0,
  );

  const weeklyFocusTasks = weeklyFocusCompleted + weeklyFocusPending;

  const focusCompletionRate =
    weeklyFocusTasks > 0
      ? Math.round((weeklyFocusCompleted / weeklyFocusTasks) * 100)
      : 0;

  // MOST TIME-CONSUMING TASKS

  const taskTimeMap: Record<
    string,
    { title: string; seconds: number; completed: number }
  > = {};

  for (const day of focusWeekData) {
    const tasks = taskHistory[day.date] ?? [];

    for (const task of tasks) {
      const seconds = getTaskFocusSeconds(task, day.date);

      if (!taskTimeMap[task.title]) {
        taskTimeMap[task.title] = {
          title: task.title,
          seconds: 0,
          completed: 0,
        };
      }

      taskTimeMap[task.title].seconds += seconds;

      if (task.completed) {
        taskTimeMap[task.title].completed++;
      }
    }
  }

  const topTasks = Object.values(taskTimeMap)
    .filter((task) => task.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 5);

  const maxTaskSeconds = Math.max(...topTasks.map((task) => task.seconds), 1);

  const mostFocusedDay = focusWeekData.reduce((best, day) =>
    day.seconds > best.seconds ? day : best,
  );

  // FOCUS SESSION HISTORY

  const allSessions = Object.values(focusSessions)
    .flat()
    .sort((a, b) => b.startedAt - a.startedAt);

  const todaySessions = focusSessions[todayKey] ?? [];

  const todaySessionTime = todaySessions.reduce(
    (total, session) => total + session.durationSeconds,
    0,
  );

  const recentSessions = allSessions.slice(0, 10);

  return (
    <section className="space-y-5 text-white">
      {/* REPORT NAVIGATION */}
      <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-2">
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
          {(
            [
              ["overview", "Overview"],
              ["focus", "Focus"],
              ["screen", "Screen time"],
              ["sessions", "Sessions"],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-3 py-3 text-sm font-medium transition ${
                activeTab === tab
                  ? "bg-violet-500/15 text-violet-300 shadow-sm shadow-violet-950/30"
                  : "text-[#88889a] hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "overview" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.13] to-[#14141e] p-5">
              <p className="text-xs font-medium text-violet-300">Focus today</p>
              <p className="mt-3 text-3xl font-bold">
                {formatTime(todayFocusTime)}
              </p>
              <p className="mt-2 text-xs text-[#88889a]">Time spent on tasks</p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs font-medium text-[#88889a]">
                Tasks completed
              </p>
              <p className="mt-3 text-3xl font-bold">{weeklyCompleted}</p>
              <p className="mt-2 text-xs text-[#88889a]">In the last 7 days</p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs font-medium text-[#88889a]">
                Completion rate
              </p>
              <p className="mt-3 text-3xl font-bold text-emerald-400">
                {completionRate}%
              </p>
              <p className="mt-2 text-xs text-[#88889a]">
                {weeklyCompleted} of {weeklyTasks} tasks
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs font-medium text-[#88889a]">
                Screen time today
              </p>
              <p className="mt-3 text-3xl font-bold">
                {formatTime(todayTotal)}
              </p>
              <p className="mt-2 text-xs text-[#88889a]">Across tracked apps</p>
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Your week</h2>
                <p className="mt-1 text-xs text-[#88889a]">
                  A quick look at daily activity.
                </p>
              </div>
              <span className="text-xs text-[#777789]">Last 7 days</span>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4">
              {weekData.map((day) => {
                const height =
                  day.completedTasks === 0
                    ? 4
                    : Math.max((day.completedTasks / maxCompleted) * 100, 8);

                return (
                  <div
                    key={day.date}
                    className="flex min-w-0 flex-col items-center gap-2"
                  >
                    <span className="text-xs font-medium text-[#c4b5fd]">
                      {day.completedTasks}
                    </span>
                    <div className="flex h-28 w-full items-end rounded-lg bg-[#1c1c29] p-1">
                      <div
                        className={`w-full rounded-md transition-all ${
                          day.date === todayKey
                            ? "bg-violet-400"
                            : "bg-violet-700/70"
                        }`}
                        style={{ height: `${height}%` }}
                        title={`${day.label}: ${day.completedTasks} completed`}
                      />
                    </div>
                    <span className="text-[11px] text-[#88889a]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3 border-t border-[#292938] pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#88889a]">Best day</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {bestDay.completedTasks > 0 ? bestDay.label : "No data yet"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#88889a]">
                  Compared with last week
                </p>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    productivityDifference > 0
                      ? "text-emerald-400"
                      : productivityDifference < 0
                        ? "text-red-400"
                        : "text-white"
                  }`}
                >
                  {productivityDifference > 0 ? "+" : ""}
                  {productivityDifference} tasks
                </p>
              </div>
              <div>
                <p className="text-xs text-[#88889a]">Weekly focus time</p>
                <p className="mt-1 text-sm font-semibold text-violet-300">
                  {formatTime(weeklyFocusTime)}
                </p>
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Goals</h2>
                <p className="mt-1 text-xs text-[#88889a]">
                  Your overall completion.
                </p>
              </div>
              <span className="text-2xl font-bold text-violet-300">
                {goalProgress}%
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292938]">
              <div
                className="h-full rounded-full bg-violet-500 transition-all"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#88889a]">
              {completedGoals} of {goals.length} goals completed
            </p>
          </div>
        </div>
      )}

      {activeTab === "focus" && (
        <div className="space-y-5">
          <DailyFocusGoal />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-5">
              <p className="text-xs text-violet-300">Today</p>
              <p className="mt-2 text-2xl font-bold">
                {formatTime(todayFocusTime)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">This week</p>
              <p className="mt-2 text-2xl font-bold">
                {formatTime(weeklyFocusTime)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">Daily average</p>
              <p className="mt-2 text-2xl font-bold">
                {formatTime(averageDailyFocus)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">Task completion</p>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                {focusCompletionRate}%
              </p>
            </div>
          </div>

          <div className={cardClass}>
            <h2 className="text-base font-semibold">Daily focus time</h2>
            <p className="mt-1 text-xs text-[#88889a]">
              Tracked time for each of the last seven days.
            </p>
            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4">
              {focusWeekData.map((day) => {
                const height =
                  day.seconds === 0
                    ? 4
                    : Math.max((day.seconds / maxFocusTime) * 100, 8);
                return (
                  <div
                    key={day.date}
                    className="flex min-w-0 flex-col items-center gap-2"
                  >
                    <span className="text-[10px] text-violet-300 sm:text-xs">
                      {formatTime(day.seconds)}
                    </span>
                    <div className="flex h-32 w-full items-end rounded-lg bg-[#1c1c29] p-1">
                      <div
                        className={`w-full rounded-md ${day.date === todayKey ? "bg-violet-400" : "bg-violet-700/70"}`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#88889a]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#292938] pt-5 text-xs text-[#88889a]">
              <span>
                <span className="text-emerald-400">{weeklyFocusCompleted}</span>{" "}
                completed
              </span>
              <span>
                <span className="text-amber-400">{weeklyFocusPending}</span>{" "}
                pending
              </span>
              <span>{weeklyFocusTasks} total tasks</span>
            </div>
          </div>

          <div className={cardClass}>
            <h2 className="text-base font-semibold">
              Most time-consuming tasks
            </h2>
            <p className="mt-1 text-xs text-[#88889a]">
              Where your focus time went this week.
            </p>
            {topTasks.length === 0 ? (
              <p className="mt-5 text-sm text-[#88889a]">
                No task focus time recorded yet.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {topTasks.map((task) => (
                  <div key={task.title}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-[#777789]">
                          {task.completed} completed instances
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-violet-300">
                        {formatFocusTime(task.seconds)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#292938]">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{
                          width: `${(task.seconds / maxTaskSeconds) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/[0.10] to-[#14141e] p-5">
            <p className="text-xs font-medium text-violet-300">
              Your strongest focus day
            </p>
            <p className="mt-2 text-2xl font-bold">
              {mostFocusedDay.seconds > 0
                ? mostFocusedDay.label
                : "Not enough data yet"}
            </p>
            <p className="mt-1 text-sm text-[#88889a]">
              {formatTime(mostFocusedDay.seconds)} tracked
            </p>
          </div>
        </div>
      )}

      {activeTab === "screen" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-5">
              <p className="text-xs text-violet-300">Today</p>
              <p className="mt-2 text-3xl font-bold">
                {formatTime(todayTotal)}
              </p>
              <p className="mt-1 text-xs text-[#88889a]">
                Recorded screen time
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">Yesterday</p>
              <p className="mt-2 text-3xl font-bold">
                {formatTime(yesterdayTotal)}
              </p>
              <p className="mt-1 text-xs text-[#88889a]">
                Previous day's usage
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">Daily change</p>
              {percentageChange === null ? (
                <p className="mt-2 text-lg font-semibold text-[#88889a]">
                  No comparison yet
                </p>
              ) : (
                <>
                  <p
                    className={`mt-2 text-3xl font-bold ${
                      difference > 0
                        ? "text-red-400"
                        : difference < 0
                          ? "text-emerald-400"
                          : "text-white"
                    }`}
                  >
                    {difference > 0 ? "+" : ""}
                    {percentageChange}%
                  </p>
                  <p className="mt-1 text-xs text-[#88889a]">
                    {difference > 0
                      ? "More than yesterday"
                      : difference < 0
                        ? "Less than yesterday"
                        : "Same as yesterday"}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className={cardClass}>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Weekly screen time</h2>
                <p className="mt-1 text-xs text-[#88889a]">
                  Daily usage across the last seven days.
                </p>
              </div>
              <span className="text-sm font-semibold text-violet-300">
                {formatTime(weeklyTotal)}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-4">
              {weekData.map((day) => {
                const height =
                  day.seconds === 0
                    ? 4
                    : Math.max((day.seconds / maxDailySeconds) * 100, 8);
                return (
                  <div
                    key={day.date}
                    className="flex min-w-0 flex-col items-center gap-2"
                  >
                    <span className="text-[10px] text-violet-300 sm:text-xs">
                      {formatTime(day.seconds)}
                    </span>
                    <div className="flex h-32 w-full items-end rounded-lg bg-[#1c1c29] p-1">
                      <div
                        className={`w-full rounded-md ${day.date === todayKey ? "bg-violet-400" : "bg-violet-700/70"}`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#88889a]">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 border-t border-[#292938] pt-5">
              <p className="text-xs text-[#88889a]">
                Compared with the previous seven days
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  weeklyDifference > 0
                    ? "text-red-400"
                    : weeklyDifference < 0
                      ? "text-emerald-400"
                      : "text-white"
                }`}
              >
                {weeklyDifference > 0 ? "+" : ""}
                {formatTime(Math.abs(weeklyDifference))}
                {weeklyDifference > 0
                  ? " more"
                  : weeklyDifference < 0
                    ? " less"
                    : " — no difference"}
              </p>
            </div>
          </div>

          <div className={cardClass}>
            <h2 className="text-base font-semibold">Today's app usage</h2>
            <p className="mt-1 text-xs text-[#88889a]">
              A breakdown of where your screen time went.
            </p>
            {appBreakdown.length === 0 ? (
              <p className="mt-5 text-sm text-[#88889a]">
                No screen time recorded today yet.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {appBreakdown.map((app) => {
                  const percentage =
                    todayTotal > 0 ? (app.seconds / todayTotal) * 100 : 0;
                  return (
                    <div key={app.name}>
                      <div className="mb-2 flex justify-between gap-3 text-sm">
                        <span className="font-medium">{app.name}</span>
                        <span className="text-[#88889a]">
                          {formatTime(app.seconds)} · {Math.round(percentage)}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#292938]">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="text-base font-semibold">
              Daily screen-time history
            </h2>
            {history.length === 0 ? (
              <p className="mt-4 text-sm text-[#88889a]">
                No daily history recorded yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#292938]">
                {[...history]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((record) => (
                    <div
                      key={record.date}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <span className="text-sm text-[#b7b7c5]">
                        {formatSessionDate(record.date)}
                      </span>
                      <span className="text-sm font-semibold text-violet-300">
                        {formatTime(record.totalSeconds)}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-5">
              <p className="text-xs text-violet-300">Today's sessions</p>
              <p className="mt-2 text-3xl font-bold">{todaySessions.length}</p>
              <p className="mt-1 text-xs text-[#88889a]">
                {formatFocusTime(todaySessionTime)} total focus time
              </p>
            </div>
            <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
              <p className="text-xs text-[#88889a]">All recorded sessions</p>
              <p className="mt-2 text-3xl font-bold">{allSessions.length}</p>
              <p className="mt-1 text-xs text-[#88889a]">
                Across all recorded days
              </p>
            </div>
          </div>

          <div className={cardClass}>
            <h2 className="text-base font-semibold">Recent focus sessions</h2>
            <p className="mt-1 text-xs text-[#88889a]">
              Your ten most recent completed sessions.
            </p>
            {recentSessions.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-[#39394a] p-8 text-center">
                <p className="text-sm text-[#b7b7c5]">No focus sessions yet.</p>
                <p className="mt-2 text-xs text-[#777789]">
                  Start a task timer and pause it when you're finished.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#292938]">
                {recentSessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium">
                        {session.taskTitle}
                      </p>
                      <p className="mt-1 text-xs text-[#777789]">
                        {formatSessionDate(session.date)} ·{" "}
                        {formatSessionTime(session.startedAt)} –{" "}
                        {formatSessionTime(session.endedAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-violet-300">
                      {formatFocusTime(session.durationSeconds)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
