"use client";

import { useEffect, useState } from "react";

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

interface DayData {
  date: string;
  label: string;
  seconds: number;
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

  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function getAppSeconds(app: AppUsage, now: number) {
  const extraSeconds =
    app.isRunning && app.startedAt !== null
      ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
      : 0;

  return (app.totalSeconds || 0) + extraSeconds;
}

export default function Reports() {
  const [apps, setApps] = useState<AppUsage[]>([]);
  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [now, setNow] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function loadData() {
      try {
        const savedApps = localStorage.getItem("screenTimeApps");
        const savedHistory = localStorage.getItem("screenTimeHistory");

        setApps(savedApps ? JSON.parse(savedApps) : []);
        setHistory(savedHistory ? JSON.parse(savedHistory) : []);
      } catch {
        setApps([]);
        setHistory([]);
      }

      setNow(Date.now());
      setLoaded(true);
    }

    loadData();

    const interval = setInterval(loadData, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!loaded) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">
        Loading reports...
      </div>
    );
  }

  const todayKey = getDateKey(new Date());

  const todayTotal = apps.reduce(
    (total, app) => total + getAppSeconds(app, now),
    0,
  );

  function getHistoryTotal(date: string) {
    return history
      .filter((record) => record.date === date)
      .reduce((total, record) => total + record.totalSeconds, 0);
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const yesterdayKey = getDateKey(yesterday);
  const yesterdayTotal = getHistoryTotal(yesterdayKey);

  const difference = todayTotal - yesterdayTotal;

  const percentageChange =
    yesterdayTotal > 0 ? Math.round((difference / yesterdayTotal) * 100) : null;

  const weekData: DayData[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dateKey = getDateKey(date);

    const seconds =
      dateKey === todayKey ? todayTotal : getHistoryTotal(dateKey);

    weekData.push({
      date: dateKey,
      label: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      seconds,
    });
  }

  const weeklyTotal = weekData.reduce((total, day) => total + day.seconds, 0);

  const previousWeekTotal = history
    .filter((record) => {
      const recordDate = new Date(`${record.date}T00:00:00`);
      const daysAgo =
        (new Date(`${todayKey}T00:00:00`).getTime() - recordDate.getTime()) /
        86400000;

      return daysAgo >= 7 && daysAgo < 14;
    })
    .reduce((total, record) => total + record.totalSeconds, 0);

  const weeklyDifference = weeklyTotal - previousWeekTotal;

  const maxDailySeconds = Math.max(...weekData.map((day) => day.seconds), 1);

  const appBreakdown = apps
    .map((app) => ({
      name: app.name,
      seconds: getAppSeconds(app, now),
    }))
    .filter((app) => app.seconds > 0)
    .sort((a, b) => b.seconds - a.seconds);

  return (
    <section className="space-y-6 text-white">
      {/* DAILY STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/70 to-zinc-900 p-5">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-violet-500/10 blur-2xl" />

          <div className="relative">
            <p className="text-sm font-medium text-violet-300">
              TODAY'S SCREEN TIME
            </p>
            <p className="mt-4 text-3xl font-bold">{formatTime(todayTotal)}</p>
            <p className="mt-2 text-xs text-zinc-400">Total recorded usage</p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm font-medium text-zinc-400">YESTERDAY</p>
          <p className="mt-4 text-3xl font-bold text-white">
            {formatTime(yesterdayTotal)}
          </p>
          <p className="mt-2 text-xs text-zinc-500">Previous day's usage</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:col-span-2 xl:col-span-1">
          <p className="text-sm font-medium text-zinc-400">DAILY COMPARISON</p>

          {percentageChange === null ? (
            <p className="mt-4 text-xl font-bold text-zinc-400">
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
                      : "text-zinc-300"
                }`}
              >
                {difference > 0 ? "+" : ""}
                {percentageChange}%
              </p>

              <p className="mt-2 text-xs text-zinc-500">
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

      {/* WEEKLY CHART */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Weekly overview</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Your screen time over the last seven days.
            </p>
          </div>

          <div className="rounded-xl bg-violet-500/10 px-4 py-2">
            <p className="text-xs text-violet-300">Weekly total</p>
            <p className="mt-1 text-xl font-bold text-violet-400">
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

            const isToday = day.date === todayKey;

            return (
              <div
                key={day.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-3"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isToday
                        ? "bg-violet-400"
                        : "bg-violet-600/60 hover:bg-violet-500"
                    }`}
                    style={{ height: `${height}%` }}
                    title={`${day.label}: ${formatTime(day.seconds)}`}
                  />
                </div>

                <span
                  className={`text-xs ${
                    isToday ? "font-bold text-violet-300" : "text-zinc-500"
                  }`}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5">
          <div>
            <p className="text-sm text-zinc-500">
              Compared with the previous seven days
            </p>

            <p
              className={`mt-2 text-lg font-bold ${
                weeklyDifference > 0
                  ? "text-red-400"
                  : weeklyDifference < 0
                    ? "text-emerald-400"
                    : "text-zinc-300"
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
      </div>

      {/* APP BREAKDOWN */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-bold">Today's app breakdown</h3>
          <p className="mt-1 text-sm text-zinc-500">
            See where your time is going.
          </p>
        </div>

        {appBreakdown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-700 py-8 text-center">
            <p className="text-sm text-zinc-400">
              No screen time recorded today yet.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {appBreakdown.map((app) => {
              const percentage =
                todayTotal > 0 ? (app.seconds / todayTotal) * 100 : 0;

              return (
                <div key={app.name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-zinc-200">
                      {app.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-zinc-400">
                        {formatTime(app.seconds)}
                      </span>
                      <span className="w-12 text-right text-xs text-zinc-500">
                        {Math.round(percentage)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-500"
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
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold">Daily history</h3>
          <p className="mt-1 text-sm text-zinc-500">
            Your previously recorded screen time.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-700 py-8 text-center">
            <p className="text-sm text-zinc-400">
              Your daily history will appear here after the first day is
              completed.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {[...history]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((record) => (
                <div
                  key={record.date}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-4 transition hover:bg-zinc-800/60"
                >
                  <span className="text-sm text-zinc-300">{record.date}</span>

                  <span className="font-semibold text-white">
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
