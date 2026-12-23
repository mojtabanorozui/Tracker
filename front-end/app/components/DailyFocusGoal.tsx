"use client";

import { useEffect, useState } from "react";
import { useTasks } from "../lib/useTasks";

const STORAGE_KEY = "daytrack_daily_focus_goal";

function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function DailyFocusGoal() {
  const { taskHistory, today, loaded } = useTasks();

  const [goalHours, setGoalHours] = useState(2);
  const [goalLoaded, setGoalLoaded] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    try {
      const savedGoal = localStorage.getItem(STORAGE_KEY);

      if (savedGoal) {
        const parsedGoal = Number(savedGoal);

        if (Number.isFinite(parsedGoal) && parsedGoal > 0) {
          setGoalHours(parsedGoal);
        }
      }
    } catch (error) {
      console.error("Could not load focus goal:", error);
    }

    setGoalLoaded(true);
  }, []);

  useEffect(() => {
    if (!goalLoaded) return;

    localStorage.setItem(STORAGE_KEY, String(goalHours));
  }, [goalHours, goalLoaded]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const todayTasks = taskHistory[today] ?? [];

  const focusSeconds = todayTasks.reduce((total, task) => {
    const savedSeconds = task.totalSeconds ?? 0;

    const runningSeconds =
      task.startedAt !== null && task.startedAt !== undefined
        ? Math.max(0, Math.floor((now - task.startedAt) / 1000))
        : 0;

    return total + savedSeconds + runningSeconds;
  }, 0);

  const goalSeconds = goalHours * 3600;

  const progress = Math.min(
    100,
    Math.round((focusSeconds / goalSeconds) * 100),
  );

  const remainingSeconds = Math.max(0, goalSeconds - focusSeconds);
  const completed = focusSeconds >= goalSeconds;

  function updateGoal(value: string) {
    const parsed = Number(value);

    if (Number.isFinite(parsed) && parsed >= 0.25 && parsed <= 24) {
      setGoalHours(parsed);
    }
  }

  if (!loaded || !goalLoaded) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#292938] bg-[#14141e] p-5 text-white shadow-sm md:p-6">
      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4">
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
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-400">
              Daily target
            </p>
          </div>

          <h2 className="mt-3 text-xl font-bold tracking-tight">Focus goal</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Build your daily focus consistency.
          </p>
        </div>

        <div
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
            completed
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : "border-violet-500/20 bg-violet-500/10 text-violet-400"
          }`}
        >
          {completed ? "Goal completed" : "In progress"}
        </div>
      </div>

      {/* PROGRESS */}
      <div className="mt-7">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              {formatTime(focusSeconds)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Total focus time today</p>
          </div>

          <p className="text-lg font-bold tabular-nums text-violet-400">
            {progress}%
          </p>
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#292938]">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              completed
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-violet-600 to-violet-400"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-zinc-500">
          <span>0h</span>
          <span>Target: {goalHours}h</span>
        </div>
      </div>

      {/* REMAINING TIME */}
      <div className="mt-6 rounded-xl border border-[#292938] bg-[#191923] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-zinc-500">
              {completed ? "Daily achievement" : "Remaining focus time"}
            </p>

            <p
              className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${
                completed ? "text-emerald-400" : "text-violet-400"
              }`}
            >
              {completed ? "Completed!" : formatTime(remainingSeconds)}
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              {completed
                ? "You've reached your focus target for today."
                : "Keep going. You're making progress."}
            </p>
          </div>

          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              completed
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-violet-500/10 text-violet-400"
            }`}
          >
            {completed ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* EDIT GOAL */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-zinc-300">
            Daily focus target
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Set between 15 minutes and 24 hours.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#292938] bg-[#191923] px-3 py-2 transition focus-within:border-violet-500/60">
          <input
            id="daily-focus-goal"
            type="number"
            min="0.25"
            max="24"
            step="0.25"
            value={goalHours}
            onChange={(event) => updateGoal(event.target.value)}
            className="w-12 bg-transparent text-center text-sm font-semibold text-white outline-none"
          />
          <span className="text-xs text-zinc-500">hours</span>
        </div>
      </div>
    </section>
  );
}
