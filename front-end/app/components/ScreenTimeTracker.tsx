"use client";

import { useState } from "react";
import { useScreenTime } from "../lib/useScreenTime";

export default function ScreenTimeTracker() {
  const {
    entries,
    activeTimer,
    activeSeconds,
    saving,
    addEntry,
    deleteEntry,
    startEntryTimer,
    stopEntryTimer,
  } = useScreenTime();

  const [app, setApp] = useState("");
  const [minutes, setMinutes] = useState("");

  const today = new Date().toLocaleDateString("en-CA");

  const todayEntries = entries.filter((entry) => entry.date === today);

  const totalMinutes = todayEntries.reduce(
    (total, entry) => total + entry.minutes,
    0,
  );

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  function formatEntryTime(totalSeconds: number) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  }

  async function handleAdd() {
    const value = Number(minutes);

    if (!app.trim() || !Number.isInteger(value) || value <= 0) {
      return;
    }

    const saved = await addEntry(app.trim(), value);

    if (saved) {
      setApp("");
      setMinutes("");
    }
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
            {hours}
            <span className="ml-2 text-xl text-zinc-400">h</span>{" "}
            {remainingMinutes}
            <span className="ml-2 text-xl text-zinc-400">m</span>
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            Total recorded app usage today.
          </p>
        </div>
      </section>

      {/* MANUAL ENTRY */}

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white">Add screen time</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Record time you've already spent in an app.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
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
              step="1"
              placeholder="e.g. 45"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="dt-input w-full"
            />
          </div>
        </div>

        <button
          onClick={handleAdd}
          disabled={
            !app.trim() ||
            !minutes ||
            !Number.isInteger(Number(minutes)) ||
            Number(minutes) <= 0
          }
          className="mt-4 w-full rounded-xl bg-violet-600 px-4 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Add Screen Time
        </button>
      </section>

      {/* TODAY'S ACTIVITY */}

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 md:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Today's activity</h2>

            <p className="mt-1 text-sm text-zinc-500">
              Track and manage your app usage.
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
              Add an app to start tracking your usage.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayEntries.map((entry) => {
              const isRunning = activeTimer?.entryId === entry.id;

              return (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 transition hover:border-zinc-700"
                >
                  {/* APP INFORMATION */}

                  <div className="flex min-w-0 flex-1 items-center gap-3">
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

                  {/* TIMER AND ACTIONS */}

                  <div className="flex items-center gap-2">
                    {isRunning ? (
                      <>
                        <span className="font-mono text-sm font-semibold tabular-nums text-emerald-400">
                          {formatEntryTime(activeSeconds)}
                        </span>

                        <button
                          onClick={stopEntryTimer}
                          disabled={saving}
                          className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Stop"}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => startEntryTimer(entry.id)}
                        disabled={!!activeTimer || saving}
                        className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ▶ Start
                      </button>
                    )}

                    <button
                      onClick={() => deleteEntry(entry.id)}
                      disabled={isRunning || saving}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-30"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
