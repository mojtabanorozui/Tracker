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
      {/* DAILY FOCUS GOAL */}

      <DailyFocusGoal />

      {/* FOCUS ANALYTICS */}

      <div className={cardClass}>
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-xl">
              ⏱️
            </div>
            <div>
              <h2 className="text-lg font-bold">Focus analytics</h2>
              <p className="text-xs text-[#88889a]">
                Understand how you spend your working time.
              </p>
            </div>
          </div>
        </div>

        {/* FOCUS OVERVIEW */}

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
            <p className="text-xs font-medium text-violet-300">Today's focus</p>
            <p className="mt-3 text-2xl font-bold text-violet-300">
              {formatTime(todayFocusTime)}
            </p>
            <p className="mt-2 text-xs text-[#88889a]">Tracked task time</p>
          </div>

          <div className="rounded-xl border border-[#343044] bg-[#191923] p-4">
            <p className="text-xs font-medium text-[#aaa0d6]">Weekly focus</p>
            <p className="mt-3 text-2xl font-bold text-[#c4b5fd]">
              {formatTime(weeklyFocusTime)}
            </p>
            <p className="mt-2 text-xs text-[#88889a]">Last seven days</p>
          </div>

          <div className="rounded-xl border border-[#343044] bg-[#191923] p-4">
            <p className="text-xs font-medium text-[#aaa0d6]">Daily average</p>
            <p className="mt-3 text-2xl font-bold text-[#c4b5fd]">
              {formatTime(averageDailyFocus)}
            </p>
            <p className="mt-2 text-xs text-[#88889a]">Average per day</p>
          </div>

          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
            <p className="text-xs font-medium text-emerald-300">
              Focus completion
            </p>
            <p className="mt-3 text-2xl font-bold text-emerald-400">
              {focusCompletionRate}%
            </p>
            <p className="mt-2 text-xs text-[#88889a]">
              {weeklyFocusCompleted} of {weeklyFocusTasks} tasks
            </p>
          </div>
        </div>

        {/* WEEKLY FOCUS CHART */}

        <div className="mt-8">
          <h3 className="text-sm font-semibold">Daily focus time</h3>
          <p className={mutedText}>
            Your tracked task time over the last seven days.
          </p>

          <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
            {focusWeekData.map((day) => {
              const height =
                day.seconds === 0
                  ? 2
                  : Math.max((day.seconds / maxFocusTime) * 100, 3);

              return (
                <div
                  key={day.date}
                  className="flex h-full flex-1 flex-col items-center gap-2"
                >
                  <span className="text-[10px] text-violet-300 sm:text-xs">
                    {formatTime(day.seconds)}
                  </span>

                  <div className="flex min-h-0 w-full flex-1 items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        day.date === todayKey
                          ? "bg-violet-400"
                          : "bg-violet-700/60"
                      }`}
                      style={{ height: `${height}%` }}
                      title={`${day.label}: ${formatTime(day.seconds)}`}
                    />
                  </div>

                  <span className="text-xs text-[#88889a]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* TASK COMPLETION BREAKDOWN */}

        <div className="mt-8 border-t border-[#292938] pt-6">
          <h3 className="text-sm font-semibold">Task completion breakdown</h3>
          <p className={mutedText}>Tasks recorded over the last seven days.</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.05] p-4">
              <p className="text-xs text-[#88889a]">Completed</p>
              <p className="mt-2 text-2xl font-bold text-emerald-400">
                {weeklyFocusCompleted}
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/10 bg-amber-500/[0.05] p-4">
              <p className="text-xs text-[#88889a]">Pending</p>
              <p className="mt-2 text-2xl font-bold text-amber-400">
                {weeklyFocusPending}
              </p>
            </div>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292938]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${focusCompletionRate}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-[#777789]">
            <span>{focusCompletionRate}% completed</span>
            <span>{weeklyFocusTasks} total tasks</span>
          </div>
        </div>

        {/* TOP TASKS */}

        <div className="mt-8 border-t border-[#292938] pt-6">
          <h3 className="text-sm font-semibold">Most time-consuming tasks</h3>
          <p className={mutedText}>
            Tasks with the highest recorded focus time this week.
          </p>

          {topTasks.length === 0 ? (
            <p className="mt-5 text-sm text-[#88889a]">
              No task focus time recorded yet. Start a task timer to see your
              analytics.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {topTasks.map((task) => {
                const percentage = (task.seconds / maxTaskSeconds) * 100;

                return (
                  <div key={task.title}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-[#e4e4ed]">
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
                        className="h-full rounded-full bg-violet-500 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* BEST FOCUS DAY */}

        <div className="mt-8 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-5">
          <p className="text-xs font-medium text-violet-300">Best focus day</p>
          <p className="mt-2 text-2xl font-bold text-violet-300">
            {mostFocusedDay.seconds > 0 ? mostFocusedDay.label : "No data yet"}
          </p>
          <p className="mt-1 text-sm text-[#88889a]">
            {formatTime(mostFocusedDay.seconds)} of tracked focus time
          </p>
        </div>
      </div>

      {/* FOCUS SESSION HISTORY */}

      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-xl">
              📋
            </div>
            <div>
              <h2 className="text-lg font-bold">Focus session history</h2>
              <p className="text-xs text-[#88889a]">
                A record of your completed focus sessions.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] px-4 py-3">
            <p className="text-xs text-violet-300">Today's sessions</p>
            <p className="mt-1 text-xl font-bold text-violet-300">
              {todaySessions.length}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#292938] bg-[#191923] p-4">
            <p className="text-xs text-[#88889a]">Today's session time</p>
            <p className="mt-2 text-2xl font-bold text-violet-300">
              {formatFocusTime(todaySessionTime)}
            </p>
          </div>

          <div className="rounded-xl border border-[#292938] bg-[#191923] p-4">
            <p className="text-xs text-[#88889a]">All recorded sessions</p>
            <p className="mt-2 text-2xl font-bold text-violet-300">
              {allSessions.length}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-[#292938] pt-5">
          <h3 className="text-sm font-semibold">Recent sessions</h3>
          <p className={mutedText}>Your ten most recent focus sessions.</p>

          {recentSessions.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#39394a] p-6 text-center">
              <p className="text-sm text-[#aaaabb]">
                No focus sessions recorded yet.
              </p>
              <p className="mt-2 text-xs text-[#777789]">
                Start a task timer and pause it when you're finished. Your
                session will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col gap-3 rounded-xl border border-[#292938] bg-[#191923] p-4 transition-colors hover:border-violet-500/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-[#e4e4ed]">
                      {session.taskTitle}
                    </p>
                    <p className="mt-1 text-xs text-[#777789]">
                      {formatSessionDate(session.date)}
                      {" · "}
                      {formatSessionTime(session.startedAt)}
                      {" – "}
                      {formatSessionTime(session.endedAt)}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="text-sm font-semibold text-violet-300">
                      {formatFocusTime(session.durationSeconds)}
                    </p>
                    <p className="mt-1 text-xs text-[#777789]">Focus time</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PRODUCTIVITY OVERVIEW */}

      <div className={cardClass}>
        <div className="mb-6">
          <h2 className="text-lg font-bold">Productivity overview</h2>
          <p className={mutedText}>
            Your task performance over the last seven days.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
            <p className="text-xs font-medium text-emerald-300">
              Completed tasks
            </p>
            <p className="mt-3 text-3xl font-bold text-emerald-400">
              {weeklyCompleted}
            </p>
            <p className="mt-2 text-xs text-[#88889a]">Last 7 days</p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.05] p-4">
            <p className="text-xs font-medium text-violet-300">
              Completion rate
            </p>
            <p className="mt-3 text-3xl font-bold text-violet-300">
              {completionRate}%
            </p>
            <p className="mt-2 text-xs text-[#88889a]">
              {weeklyCompleted} of {weeklyTasks} tasks
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
            <p className="text-xs font-medium text-amber-300">
              Most productive day
            </p>
            <p className="mt-3 text-3xl font-bold text-amber-300">
              {bestDay.completedTasks > 0 ? bestDay.label : "No data"}
            </p>
            <p className="mt-2 text-xs text-[#88889a]">
              {bestDay.completedTasks} tasks completed
            </p>
          </div>
        </div>

        {/* PRODUCTIVITY CHART */}

        <div className="mt-8">
          <h3 className="text-sm font-semibold">Daily productivity</h3>
          <p className={mutedText}>Completed tasks per day.</p>

          <div className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
            {weekData.map((day) => {
              const height =
                day.completedTasks === 0
                  ? 2
                  : (day.completedTasks / maxCompleted) * 100;

              return (
                <div
                  key={day.date}
                  className="flex h-full flex-1 flex-col items-center gap-2"
                >
                  <span className="text-xs text-emerald-400">
                    {day.completedTasks}
                  </span>

                  <div className="flex min-h-0 w-full flex-1 items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        day.date === todayKey
                          ? "bg-emerald-400"
                          : "bg-emerald-700/60"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <span className="text-xs text-[#88889a]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* WEEKLY COMPARISON */}

        <div className="mt-6 border-t border-[#292938] pt-5">
          <p className="text-xs text-[#88889a]">
            Compared with the previous 7 days
          </p>
          <p
            className={`mt-2 text-lg font-bold ${
              productivityDifference > 0
                ? "text-emerald-400"
                : productivityDifference < 0
                  ? "text-red-400"
                  : "text-[#c4c4d0]"
            }`}
          >
            {productivityDifference > 0 ? "+" : ""}
            {productivityDifference} tasks
          </p>
        </div>
      </div>

      {/* GOAL PROGRESS */}

      <div className={cardClass}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Goal progress</h2>
            <p className={mutedText}>Overall goal completion.</p>
          </div>

          <span className="text-3xl font-bold text-violet-300">
            {goalProgress}%
          </span>
        </div>

        <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#292938]">
          <div
            className="h-full rounded-full bg-violet-500 transition-all duration-500"
            style={{ width: `${goalProgress}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-[#88889a]">
          {completedGoals} / {goals.length} goals completed
        </p>
      </div>

      {/* DAILY SCREEN TIME */}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/60 to-[#14141e] p-5">
          <p className="text-xs font-medium text-violet-300">
            TODAY'S SCREEN TIME
          </p>
          <p className="mt-4 text-3xl font-bold">{formatTime(todayTotal)}</p>
          <p className="mt-2 text-xs text-[#88889a]">Total recorded usage</p>
        </div>

        <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
          <p className="text-xs font-medium text-[#88889a]">YESTERDAY</p>
          <p className="mt-4 text-3xl font-bold">
            {formatTime(yesterdayTotal)}
          </p>
          <p className="mt-2 text-xs text-[#777789]">Previous day's usage</p>
        </div>

        <div className="rounded-2xl border border-[#292938] bg-[#14141e] p-5">
          <p className="text-xs font-medium text-[#88889a]">DAILY COMPARISON</p>

          {percentageChange === null ? (
            <p className="mt-4 text-xl font-bold text-[#88889a]">
              No comparison yet
            </p>
          ) : (
            <>
              <p
                className={`mt-4 text-3xl font-bold ${
                  difference > 0
                    ? "text-red-400"
                    : difference < 0
                      ? "text-emerald-400"
                      : "text-[#c4c4d0]"
                }`}
              >
                {difference > 0 ? "+" : ""}
                {percentageChange}%
              </p>

              <p className="mt-2 text-xs text-[#88889a]">
                {difference > 0
                  ? "More screen time than yesterday"
                  : difference < 0
                    ? "Less screen time than yesterday"
                    : "Same as yesterday"}
              </p>
            </>
          )}
        </div>
      </div>

      {/* WEEKLY SCREEN TIME CHART */}

      <div className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Weekly screen time</h3>
            <p className={mutedText}>
              Your screen time over the last seven days.
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] px-4 py-3">
            <p className="text-xs text-violet-300">Weekly total</p>
            <p className="mt-1 text-xl font-bold text-violet-300">
              {formatTime(weeklyTotal)}
            </p>
          </div>
        </div>

        <div className="mt-8 flex h-48 items-end justify-between gap-2 sm:gap-4">
          {weekData.map((day) => {
            const height =
              day.seconds === 0
                ? 3
                : Math.max((day.seconds / maxDailySeconds) * 100, 5);

            return (
              <div
                key={day.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      day.date === todayKey
                        ? "bg-violet-400"
                        : "bg-violet-700/60"
                    }`}
                    style={{ height: `${height}%` }}
                    title={`${day.label}: ${formatTime(day.seconds)}`}
                  />
                </div>
                <span className="text-xs text-[#88889a]">{day.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-[#292938] pt-5">
          <p className="text-xs text-[#88889a]">
            Compared with the previous seven days
          </p>

          <p
            className={`mt-2 text-lg font-bold ${
              weeklyDifference > 0
                ? "text-red-400"
                : weeklyDifference < 0
                  ? "text-emerald-400"
                  : "text-[#c4c4d0]"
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

      {/* APP BREAKDOWN */}

      <div className={cardClass}>
        <div className="mb-6">
          <h3 className="text-lg font-bold">Today's app breakdown</h3>
          <p className={mutedText}>See where your time is going.</p>
        </div>

        {appBreakdown.length === 0 ? (
          <p className="text-sm text-[#88889a]">
            No screen time recorded today yet.
          </p>
        ) : (
          <div className="space-y-5">
            {appBreakdown.map((app) => {
              const percentage =
                todayTotal > 0 ? (app.seconds / todayTotal) * 100 : 0;

              return (
                <div key={app.name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#e4e4ed]">
                      {app.name}
                    </span>
                    <span className="text-xs text-[#88889a]">
                      {formatTime(app.seconds)} · {Math.round(percentage)}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#292938]">
                    <div
                      className="h-full rounded-full bg-violet-500 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DAILY HISTORY */}

      <div className={cardClass}>
        <h3 className="text-lg font-bold">Daily history</h3>
        <p className={mutedText}>Your previously recorded screen time.</p>

        {history.length === 0 ? (
          <p className="mt-5 text-sm text-[#88889a]">
            No daily history recorded yet.
          </p>
        ) : (
          <div className="mt-5 space-y-1">
            {[...history]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((record) => (
                <div
                  key={record.date}
                  className="flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-4 transition-colors hover:border-[#292938] hover:bg-[#191923]"
                >
                  <span className="text-sm text-[#b7b7c5]">{record.date}</span>
                  <span className="text-sm font-semibold text-violet-300">
                    {formatTime(record.totalSeconds)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
