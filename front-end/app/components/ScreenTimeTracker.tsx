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

function getTodayKey() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ScreenTimeTracker() {
  const [apps, setApps] = useState<AppUsage[]>([]);
  const [history, setHistory] = useState<DailyRecord[]>([]);
  const [newAppName, setNewAppName] = useState("");
  const [newAppLimit, setNewAppLimit] = useState(120);
  const [now, setNow] = useState(0);
  const [currentDate, setCurrentDate] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Load saved data
  useEffect(() => {
    const savedApps = localStorage.getItem("screenTimeApps");
    const savedHistory = localStorage.getItem("screenTimeHistory");
    const savedDate = localStorage.getItem("screenTimeDate");

    let loadedApps: AppUsage[] = [];
    let loadedHistory: DailyRecord[] = [];

    try {
      if (savedApps) loadedApps = JSON.parse(savedApps);
      if (savedHistory) loadedHistory = JSON.parse(savedHistory);
    } catch {
      console.error("Could not load screen time data.");
    }

    const today = getTodayKey();

    // If the saved date is different, archive the previous day
    if (savedDate && savedDate !== today) {
      const previousTotal = loadedApps.reduce(
        (total, app) => total + app.totalSeconds,
        0,
      );

      if (previousTotal > 0) {
        loadedHistory = [
          {
            date: savedDate,
            totalSeconds: previousTotal,
            apps: loadedApps.map((app) => ({
              name: app.name,
              seconds: app.totalSeconds,
            })),
          },
          ...loadedHistory,
        ];
      }

      // Start a new day and pause old timers
      loadedApps = loadedApps.map((app) => ({
        ...app,
        totalSeconds: 0,
        isRunning: false,
        startedAt: null,
      }));
    }

    setApps(loadedApps);
    setHistory(loadedHistory);
    setCurrentDate(today);

    localStorage.setItem("screenTimeDate", today);

    setLoaded(true);
  }, []);

  // Update clock every second
  useEffect(() => {
    setNow(Date.now());

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Save apps and history
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("screenTimeApps", JSON.stringify(apps));
    localStorage.setItem("screenTimeHistory", JSON.stringify(history));
  }, [apps, history, loaded]);

  // Detect midnight and archive the previous day
  useEffect(() => {
    if (!loaded) return;

    const today = getTodayKey();

    if (!currentDate || today === currentDate) return;

    const recordApps = apps.map((app) => {
      const extraSeconds =
        app.isRunning && app.startedAt !== null
          ? Math.max(0, Math.floor((now - app.startedAt) / 1000))
          : 0;

      return {
        name: app.name,
        seconds: app.totalSeconds + extraSeconds,
      };
    });

    const dailyTotal = recordApps.reduce(
      (total, app) => total + app.seconds,
      0,
    );

    if (dailyTotal > 0) {
      const record: DailyRecord = {
        date: currentDate,
        totalSeconds: dailyTotal,
        apps: recordApps,
      };

      setHistory((previousHistory) => [record, ...previousHistory]);
    }

    // Reset all app timers for the new day
    setApps((previousApps) =>
      previousApps.map((app) => ({
        ...app,
        totalSeconds: 0,
        isRunning: false,
        startedAt: null,
      })),
    );

    setCurrentDate(today);
    localStorage.setItem("screenTimeDate", today);
  }, [now, loaded, currentDate, apps]);

  // Calculate current app usage
  function getUsedSeconds(app: AppUsage) {
    if (!app.isRunning || app.startedAt === null) {
      return app.totalSeconds;
    }

    return (
      app.totalSeconds + Math.max(0, Math.floor((now - app.startedAt) / 1000))
    );
  }

  // Add app
  function addApp() {
    if (newAppName.trim() === "" || newAppLimit <= 0) return;

    const newApp: AppUsage = {
      id: Date.now(),
      name: newAppName.trim(),
      limit: newAppLimit,
      totalSeconds: 0,
      isRunning: false,
      startedAt: null,
    };

    setApps((previousApps) => [...previousApps, newApp]);

    setNewAppName("");
    setNewAppLimit(120);
  }

  // Start timer
  function startTimer(id: number) {
    const currentTime = Date.now();

    setApps((previousApps) =>
      previousApps.map((app) => {
        if (app.id === id) {
          if (app.isRunning) return app;

          return {
            ...app,
            isRunning: true,
            startedAt: currentTime,
          };
        }

        if (app.isRunning && app.startedAt !== null) {
          const extraSeconds = Math.max(
            0,
            Math.floor((currentTime - app.startedAt) / 1000),
          );

          return {
            ...app,
            totalSeconds: app.totalSeconds + extraSeconds,
            isRunning: false,
            startedAt: null,
          };
        }

        return app;
      }),
    );
  }

  // Pause timer
  function pauseTimer(id: number) {
    const currentTime = Date.now();

    setApps((previousApps) =>
      previousApps.map((app) => {
        if (app.id !== id || !app.isRunning || app.startedAt === null) {
          return app;
        }

        const extraSeconds = Math.max(
          0,
          Math.floor((currentTime - app.startedAt) / 1000),
        );

        return {
          ...app,
          totalSeconds: app.totalSeconds + extraSeconds,
          isRunning: false,
          startedAt: null,
        };
      }),
    );
  }

  // Delete app
  function deleteApp(id: number) {
    setApps((previousApps) => previousApps.filter((app) => app.id !== id));
  }

  // Format seconds into hours and minutes
  function formatTime(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  // Today's total
  const totalSeconds = apps.reduce(
    (total, app) => total + getUsedSeconds(app),
    0,
  );

  // History total
  const todayHours = Math.floor(totalSeconds / 3600);
  const todayMinutes = Math.floor((totalSeconds % 3600) / 60);

  return (
    <section className="rounded-2xl border border-blue-500/30 bg-slate-900 p-6 text-white">
      <h2 className="mb-6 text-2xl font-bold text-blue-400">
        SCREEN TIME TRACKER
      </h2>

      {/* Add App */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          type="text"
          placeholder="App name (YouTube...)"
          value={newAppName}
          onChange={(e) => setNewAppName(e.target.value)}
          className="rounded-lg bg-slate-800 p-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          min="1"
          value={newAppLimit}
          onChange={(e) => setNewAppLimit(Number(e.target.value))}
          className="rounded-lg bg-slate-800 p-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          onClick={addApp}
          className="rounded-lg bg-blue-600 p-3 font-bold hover:bg-blue-500"
        >
          + Add App
        </button>
      </div>

      {/* Today's Total */}
      <div className="mb-6 rounded-xl bg-slate-800 p-4">
        <p className="text-sm text-slate-400">TODAYS SCREEN TIME</p>

        <p className="mt-1 text-3xl font-black text-blue-400">
          {todayHours}h {todayMinutes}m
        </p>
      </div>

      {/* App List */}
      <div className="space-y-4">
        {apps.length === 0 ? (
          <p className="text-slate-400">No apps added yet.</p>
        ) : (
          apps.map((app) => {
            const usedSeconds = getUsedSeconds(app);
            const usedMinutes = usedSeconds / 60;

            const progress = Math.min(
              100,
              Math.round((usedMinutes / app.limit) * 100),
            );

            const exceeded = usedMinutes >= app.limit;

            return (
              <div
                key={app.id}
                className="rounded-xl border border-slate-700 bg-slate-800 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{app.name}</h3>

                  <button
                    onClick={() => deleteApp(app.id)}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>

                <p className="mt-4 text-3xl font-black">
                  {formatTime(usedSeconds)}
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Daily limit: {app.limit} minutes
                </p>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className={`h-full rounded-full ${
                      exceeded ? "bg-red-500" : "bg-blue-500"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p
                  className={`mt-2 text-sm ${
                    exceeded ? "text-red-400" : "text-blue-300"
                  }`}
                >
                  {exceeded
                    ? "Daily limit exceeded!"
                    : `${progress}% of daily limit used`}
                </p>

                <div className="mt-4">
                  {app.isRunning ? (
                    <button
                      onClick={() => pauseTimer(app.id)}
                      className="w-full rounded-lg bg-yellow-600 px-4 py-3 font-bold hover:bg-yellow-500"
                    >
                      ⏸ Pause
                    </button>
                  ) : (
                    <button
                      onClick={() => startTimer(app.id)}
                      className="w-full rounded-lg bg-green-600 px-4 py-3 font-bold hover:bg-green-500"
                    >
                      ▶ Start
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Daily History */}
      <div className="mt-8 rounded-xl border border-blue-500/30 bg-slate-800 p-5">
        <h3 className="mb-4 text-xl font-bold text-blue-400">
          📊 DAILY HISTORY
        </h3>

        {history.length === 0 ? (
          <p className="text-sm text-slate-400">
            No previous records yet. Your first report will appear tomorrow.
          </p>
        ) : (
          <div className="space-y-4">
            {history.map((record) => (
              <div key={record.date} className="rounded-lg bg-slate-900 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-white">{record.date}</p>

                  <p className="font-bold text-blue-400">
                    {formatTime(record.totalSeconds)}
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  {record.apps.map((app, index) => (
                    <div
                      key={`${record.date}-${app.name}-${index}`}
                      className="flex justify-between text-sm text-slate-400"
                    >
                      <span>{app.name}</span>
                      <span>{formatTime(app.seconds)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
