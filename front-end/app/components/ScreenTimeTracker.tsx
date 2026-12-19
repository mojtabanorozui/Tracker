"use client";

import { useState } from "react";
import { useScreenTime } from "../lib/useScreenTime";

export default function ScreenTimeTracker() {
  const {
    entries,
    timer,
    seconds,
    addEntry,
    deleteEntry,
    startTimer,
    stopTimer,
  } = useScreenTime();

  const [app, setApp] = useState("");
  const [minutes, setMinutes] = useState("");

  const today = new Date().toLocaleDateString("en-CA");
  const todayEntries = entries.filter((entry) => entry.date === today);

  const totalMinutes = todayEntries.reduce(
    (total, entry) => total + entry.minutes,
    0,
  );

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const formatTime = () =>
    [hours, mins, secs]
      .map((value) => value.toString().padStart(2, "0"))
      .join(":");

  function handleAdd() {
    const value = Number(minutes);

    if (!app.trim() || !Number.isFinite(value) || value <= 0) return;

    addEntry(app.trim(), value);
    setApp("");
    setMinutes("");
  }

  function handleStart() {
    if (!app.trim()) return;
    startTimer(app.trim());
  }

  return (
    <div className="space-y-6">
      {/* DAILY SUMMARY */}
      <section className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/60 via-zinc-900 to-zinc-900 p-6 md:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-600/10 blur-3xl" />

        <div className="relative">
          <p className="text-sm font-medium text-violet-300">
            TODAY'S SCREEN TIME
          </p>

          <h2 className="mt-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
            {Math.floor(totalMinutes / 60)}
            <span className="ml-2 text-xl text-zinc-400">h</span>{" "}
            {totalMinutes % 60}
            <span className="ml-2 text-xl text-zinc-400">m</span>
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            Total manually recorded app usage today.
          </p>
        </div>
      </section>

      {/* TRACKER AND TIMER */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* MANUAL ENTRY */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white">Add screen time</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Record time you've already spent in an app.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Application
              </label>
              <input
                type="text"
                placeholder="e.g. YouTube, Telegram"
                value={app}
                onChange={(e) => setApp(e.target.value)}
                className="dt-input w-full"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 45"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="dt-input w-full"
              />
            </div>

            <button
              onClick={handleAdd}
              disabled={!app.trim() || !minutes || Number(minutes) <= 0}
              className="w-full rounded-xl bg-violet-600 px-4 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              + Add Screen Time
            </button>
          </div>
        </section>

        {/* LIVE TIMER */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Live timer</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Track an app in real time.
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                timer
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {timer ? "● Recording" : "● Inactive"}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/60 py-7">
            <p className="font-mono text-4xl font-bold tracking-wider text-white md:text-5xl">
              {formatTime()}
            </p>

            {timer ? (
              <p className="mt-3 text-sm text-emerald-400">
                Tracking {timer.app}
              </p>
            ) : (
              <p className="mt-3 text-sm text-zinc-500">
                Ready to start tracking
              </p>
            )}
          </div>

          <div className="mt-4">
            {timer ? (
              <button
                onClick={stopTimer}
                className="w-full rounded-xl bg-red-500/10 px-4 py-3 font-semibold text-red-400 transition hover:bg-red-500/20"
              >
                Stop Timer
              </button>
            ) : (
              <button
                onClick={handleStart}
                disabled={!app.trim()}
                className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ▶ Start Timer
              </button>
            )}
          </div>

          {!timer && (
            <p className="mt-3 text-center text-xs text-zinc-500">
              Enter an application name above before starting.
            </p>
          )}
        </section>
      </div>

      {/* TODAY'S ACTIVITY */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Today's activity</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Your manually recorded app usage.
            </p>
          </div>

          <span className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-400">
            {todayEntries.length} entries
          </span>
        </div>

        {todayEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-700 py-10 text-center">
            <div className="mb-3 text-3xl">📱</div>
            <p className="font-medium text-zinc-300">No activity recorded</p>
            <p className="mt-1 text-sm text-zinc-500">
              Your app usage will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 transition hover:border-zinc-700"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-lg text-violet-400">
                    📱
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-zinc-200">
                      {entry.app}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {entry.minutes} minutes
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
