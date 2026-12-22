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

  // Load saved goal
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

  // Save goal whenever it changes
  useEffect(() => {
    if (!goalLoaded) return;

    localStorage.setItem(STORAGE_KEY, String(goalHours));
  }, [goalHours, goalLoaded]);

  // Update live timer progress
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

  if (!loaded || !goalLoaded) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 text-white md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Daily target
          </p>

          <h2 className="mt-2 text-xl font-bold">Focus goal</h2>

          <p className="mt-1 text-sm text-zinc-500">
            Build your daily focus consistency.
          </p>
        </div>

        <div
          className={`rounded-xl px-3 py-2 text-xs font-semibold ${
            completed
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-sky-500/10 text-sky-400"
          }`}
        >
          {completed ? "Goal completed" : "In progress"}
        </div>
      </div>

      {/* PROGRESS */}
      <div className="mt-6">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-bold text-white">
              {formatTime(focusSeconds)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Focused today</p>
          </div>

          <p className="text-sm font-semibold text-sky-400">{progress}%</p>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              completed ? "bg-emerald-500" : "bg-sky-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-zinc-500">
          <span>0h</span>
          <span>Target: {goalHours}h</span>
        </div>
      </div>

      {/* REMAINING TIME */}
      <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
        {completed ? (
          <>
            <p className="text-sm font-semibold text-emerald-400">
              Daily goal achieved!
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              You've reached your focus target for today.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-zinc-400">Remaining focus time</p>
            <p className="mt-2 text-2xl font-bold text-sky-400">
              {formatTime(remainingSeconds)}
            </p>
          </>
        )}
      </div>

      {/* EDIT GOAL */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="daily-focus-goal" className="text-sm text-zinc-400">
          Daily target (hours)
        </label>

        <input
          id="daily-focus-goal"
          type="number"
          min="0.25"
          max="24"
          step="0.25"
          value={goalHours}
          onChange={(event) => updateGoal(event.target.value)}
          className="w-24 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-center text-sm text-white outline-none transition focus:border-sky-500"
        />
      </div>
    </section>
  );
}
