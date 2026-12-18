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
      <div className="rounded-2xl bg-zinc-900 p-6 text-zinc-400">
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
    <section className="space-y-6 rounded-2xl bg-zinc-950 p-6 text-white">
      <div>
        <h2 className="text-2xl font-bold">Reports & Analytics</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Understand how you spend your time.
        </p>
      </div>

      {/* Daily overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Today's Screen Time</p>
          <p className="mt-2 text-3xl font-bold text-blue-400">
            {formatTime(todayTotal)}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Yesterday</p>
          <p className="mt-2 text-3xl font-bold">
            {formatTime(yesterdayTotal)}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Daily Comparison</p>

          {percentageChange === null ? (
            <p className="mt-2 text-xl font-bold text-zinc-400">
              No comparison yet
            </p>
          ) : (
            <>
              <p
                className={`mt-2 text-3xl font-bold ${
                  difference > 0
                    ? "text-red-400"
                    : difference < 0
                      ? "text-green-400"
                      : "text-zinc-300"
                }`}
              >
                {difference > 0 ? "+" : ""}
                {percentageChange}%
              </p>
              <p className="mt-1 text-xs text-zinc-500">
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

      {/* Weekly overview */}
      <div className="rounded-xl bg-zinc-900 p-5">
        <h3 className="text-lg font-semibold">This Week</h3>

        <p className="mt-2 text-3xl font-bold text-purple-400">
          {formatTime(weeklyTotal)}
        </p>

        <p className="mt-1 text-sm text-zinc-400">
          Total screen time over the last 7 days
        </p>

        <div className="mt-8 flex h-48 items-end justify-between gap-3">
          {weekData.map((day) => {
            const height =
              day.seconds === 0
                ? 4
                : Math.max((day.seconds / maxDailySeconds) * 100, 5);

            return (
              <div
                key={day.date}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-purple-500 transition-all"
                    style={{ height: `${height}%` }}
                    title={`${day.label}: ${formatTime(day.seconds)}`}
                  />
                </div>

                <span className="text-xs text-zinc-400">{day.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-zinc-800 pt-4">
          <p className="text-sm text-zinc-400">
            Compared with the previous 7 days
          </p>

          <p
            className={`mt-2 text-xl font-bold ${
              weeklyDifference > 0
                ? "text-red-400"
                : weeklyDifference < 0
                  ? "text-green-400"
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

      {/* App breakdown */}
      <div className="rounded-xl bg-zinc-900 p-5">
        <h3 className="text-lg font-semibold">Today's App Breakdown</h3>

        {appBreakdown.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">
            No screen time recorded today yet.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {appBreakdown.map((app) => {
              const percentage =
                todayTotal > 0 ? (app.seconds / todayTotal) * 100 : 0;

              return (
                <div key={app.name}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="font-medium">{app.name}</span>
                    <span className="text-zinc-400">
                      {formatTime(app.seconds)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History */}
      <div className="rounded-xl bg-zinc-900 p-5">
        <h3 className="text-lg font-semibold">Daily History</h3>

        {history.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">
            Your daily history will appear here after the first day is
            completed.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {[...history]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((record) => (
                <div
                  key={record.date}
                  className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-3 last:border-0"
                >
                  <span className="text-sm text-zinc-300">{record.date}</span>

                  <span className="font-semibold">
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
