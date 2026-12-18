"use client";

import { useEffect, useState } from "react";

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

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function ActivityCalendar() {
  const [currentMonth, setCurrentMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [todayKey, setTodayKey] = useState("");

  const [activity, setActivity] = useState<ActivityData>({});
  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [apps, setApps] = useState<AppUsage[]>([]);
  const [now, setNow] = useState(0);

  // Read saved activity
  useEffect(() => {
    function loadData() {
      const today = new Date();

      setCurrentMonth((month) => (month ? month : today));
      setSelectedDate((date) => (date ? date : getDateKey(today)));
      setTodayKey(getDateKey(today));
      setNow(Date.now());

      try {
        const savedActivity = localStorage.getItem("daytrack_activity");
        const savedHistory = localStorage.getItem("screenTimeHistory");
        const savedApps = localStorage.getItem("screenTimeApps");

        setActivity(savedActivity ? JSON.parse(savedActivity) : {});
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
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">
        Loading calendar...
      </section>
    );
  }

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Monday = 0, Sunday = 6
  const startingDay = (firstDay.getDay() + 6) % 7;

  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedActivity = activity[selectedDate];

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

  const selectedScreenTime =
    selectedDate === todayKey
      ? selectedApps.reduce((total, app) => total + app.seconds, 0)
      : selectedHistory?.totalSeconds || 0;

  const hasActivity =
    (selectedActivity?.completedTasks || 0) > 0 || selectedScreenTime > 0;

  function previousMonth() {
    setCurrentMonth(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentMonth(new Date(year, month + 1, 1));
  }

  function getDayActivity(day: number) {
    const dateKey = getDateKey(new Date(year, month, day));

    const taskCount = activity[dateKey]?.completedTasks || 0;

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

    return {
      taskCount,
      screenTime,
      active: taskCount > 0 || screenTime > 0,
    };
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Activity Calendar</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Track your daily progress.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentMonth(new Date());
            setSelectedDate(todayKey);
          }}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
        >
          Today
        </button>
      </div>

      {/* Month navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={previousMonth}
          className="rounded-lg bg-zinc-800 px-4 py-2 hover:bg-zinc-700"
        >
          ←
        </button>

        <h3 className="text-lg font-semibold">
          {currentMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button
          onClick={nextMonth}
          className="rounded-lg bg-zinc-800 px-4 py-2 hover:bg-zinc-700"
        >
          →
        </button>
      </div>

      {/* Calendar */}
      <div className="mt-6 grid grid-cols-7 gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-medium text-zinc-500"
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
              key={dateKey}
              onClick={() => setSelectedDate(dateKey)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-colors ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : dayActivity.active
                    ? "bg-green-500/20 text-green-300 hover:bg-green-500/30"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              } ${isToday && !isSelected ? "ring-2 ring-blue-500" : ""}`}
            >
              <span>{day}</span>

              {dayActivity.active && (
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-green-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-wrap gap-5 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-green-500/50" />
          Active day
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-zinc-700" />
          No recorded activity
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border-2 border-blue-500" />
          Today
        </div>
      </div>

      {/* Selected day details */}
      <div className="mt-8 rounded-xl bg-zinc-800/70 p-5">
        <h3 className="text-lg font-semibold">
          {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </h3>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-zinc-400">Completed tasks</p>
            <p className="mt-1 text-2xl font-bold text-green-400">
              {selectedActivity?.completedTasks || 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-zinc-400">Screen time</p>
            <p className="mt-1 text-2xl font-bold text-blue-400">
              {formatTime(selectedScreenTime)}
            </p>
          </div>
        </div>

        {selectedApps.length > 0 && (
          <div className="mt-5 border-t border-zinc-700 pt-4">
            <h4 className="mb-3 text-sm font-semibold text-zinc-300">
              App activity
            </h4>

            {selectedApps.map((app) => (
              <div
                key={app.name}
                className="flex justify-between gap-3 py-1 text-sm"
              >
                <span className="text-zinc-400">{app.name}</span>
                <span>{formatTime(app.seconds)}</span>
              </div>
            ))}
          </div>
        )}

        {!hasActivity && (
          <p className="mt-4 text-sm text-zinc-500">
            No activity recorded for this day yet.
          </p>
        )}
      </div>
    </section>
  );
}
