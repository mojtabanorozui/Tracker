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

  useEffect(() => {
    function loadData() {
      const today = new Date();

      setCurrentMonth((month) => month || today);
      setSelectedDate((date) => date || getDateKey(today));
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
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 text-white md:p-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Activity calendar</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Your daily consistency at a glance.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentMonth(new Date());
            setSelectedDate(todayKey);
          }}
          className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20"
        >
          Today
        </button>
      </div>

      {/* MONTH NAVIGATION */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={previousMonth}
          aria-label="Previous month"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-lg text-zinc-400 transition hover:border-violet-500/40 hover:text-white"
        >
          ←
        </button>

        <h3 className="text-lg font-bold">
          {currentMonth.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button
          onClick={nextMonth}
          aria-label="Next month"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-lg text-zinc-400 transition hover:border-violet-500/40 hover:text-white"
        >
          →
        </button>
      </div>

      {/* CALENDAR */}
      <div className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-zinc-500 sm:text-xs"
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
              aria-label={`${dateKey}${dayActivity.active ? ", active day" : ""}`}
              aria-pressed={isSelected}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs font-medium transition-all sm:text-sm ${
                isSelected
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-900/30"
                  : dayActivity.active
                    ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                    : "border border-transparent bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800"
              } ${
                isToday && !isSelected
                  ? "ring-2 ring-inset ring-violet-500"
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
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 border-t border-zinc-800 pt-5">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-3 w-3 rounded bg-emerald-500/50" />
          Active day
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-3 w-3 rounded bg-zinc-800" />
          No activity
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-3 w-3 rounded border-2 border-violet-500" />
          Today
        </div>
      </div>

      {/* SELECTED DAY */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/60">
        <div className="border-b border-zinc-800 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Selected day
          </p>

          <h3 className="mt-2 text-lg font-bold text-white">
            {new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 p-4 sm:gap-4 sm:p-5">
          <div className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.05] p-4">
            <p className="text-xs text-zinc-500">Completed tasks</p>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {selectedActivity?.completedTasks || 0}
            </p>
          </div>

          <div className="rounded-xl border border-violet-500/10 bg-violet-500/[0.05] p-4">
            <p className="text-xs text-zinc-500">Screen time</p>
            <p className="mt-2 text-2xl font-bold text-violet-400">
              {formatTime(selectedScreenTime)}
            </p>
          </div>
        </div>

        {selectedApps.length > 0 && (
          <div className="mx-5 border-t border-zinc-800 py-5">
            <h4 className="mb-4 text-sm font-semibold text-zinc-300">
              App activity
            </h4>

            <div className="space-y-3">
              {selectedApps.map((app) => (
                <div
                  key={app.name}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="text-zinc-400">{app.name}</span>
                  <span className="font-medium text-zinc-200">
                    {formatTime(app.seconds)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!hasActivity && (
          <p className="px-5 pb-5 text-sm text-zinc-500">
            No activity recorded for this day yet. Every new day is another
            opportunity.
          </p>
        )}
      </div>
    </section>
  );
}
