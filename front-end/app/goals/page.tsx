"use client";

import { useState } from "react";
import GoalList from "../components/GoalList";
import { useGoals } from "../lib/useGoals";

export default function GoalsPage() {
  const { goals, addGoal, toggleGoal, deleteGoal } = useGoals();
  const [newGoal, setNewGoal] = useState("");

  const completedGoals = goals.filter((goal) => goal.completed).length;
  const pendingGoals = goals.length - completedGoals;

  const progress =
    goals.length === 0 ? 0 : Math.round((completedGoals / goals.length) * 100);

  function handleAddGoal() {
    const title = newGoal.trim();

    if (!title) return;

    addGoal(title);
    setNewGoal("");
  }

  return (
    <main className="mx-auto max-w-[1500px] space-y-7 pb-12">
      {/* HEADER */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            Personal development
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Goals
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Define what matters. Work toward something bigger.
          </p>
        </div>

        <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.07] px-4 py-2.5">
          <p className="text-xs font-medium text-violet-300">
            Your achievement
          </p>
          <p className="mt-1 text-lg font-bold text-white">
            {progress}%{" "}
            <span className="text-sm font-medium text-zinc-500">completed</span>
          </p>
        </div>
      </header>

      {/* OVERVIEW */}
      <section className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#211832] via-[#191522] to-[#15151e] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/[0.09] blur-3xl" />

        <div className="relative grid gap-7 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          {/* Progress */}
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-lg text-violet-300">
                ◎
              </div>
              <p className="text-sm font-semibold text-violet-200">
                Overall achievement
              </p>
            </div>

            <div className="mt-5 flex items-end gap-2">
              <h2 className="text-5xl font-bold tracking-tight text-white">
                {progress}
                <span className="text-3xl text-violet-300">%</span>
              </h2>
            </div>

            <p className="mt-2 text-sm text-zinc-400">
              {completedGoals} of {goals.length} goals completed
            </p>

            <div
              className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/[0.08]"
              role="progressbar"
              aria-label="Overall goal achievement"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 shadow-[0_0_12px_rgba(139,92,246,0.3)] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-zinc-500">
              {goals.length === 0
                ? "Start by creating your first goal."
                : progress === 100
                  ? "Amazing work. You've completed every goal!"
                  : "Keep showing up. Progress comes from consistency."}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-amber-500/10 bg-amber-500/[0.045] p-4 sm:p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-lg text-amber-400">
                ◷
              </div>

              <p className="mt-4 text-3xl font-bold text-amber-400">
                {pendingGoals}
              </p>

              <p className="mt-1 text-xs text-zinc-500">Active goals</p>
            </div>

            <div className="rounded-2xl border border-emerald-500/10 bg-emerald-500/[0.045] p-4 sm:p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-lg text-emerald-400">
                ✓
              </div>

              <p className="mt-4 text-3xl font-bold text-emerald-400">
                {completedGoals}
              </p>

              <p className="mt-1 text-xs text-zinc-500">Completed goals</p>
            </div>
          </div>
        </div>
      </section>

      {/* ADD GOAL */}
      <section className="rounded-2xl border border-[#292938] bg-[#14141e] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/15 bg-violet-500/10 text-xl text-violet-400">
            +
          </div>

          <div>
            <h2 className="text-base font-semibold text-white">
              Create a new goal
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              What do you want to accomplish?
            </p>
          </div>
        </div>

        <form
          className="mt-5 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddGoal();
          }}
        >
          <input
            type="text"
            aria-label="New goal"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="e.g. Learn Next.js, gain 5kg..."
            className="dt-input min-w-0 flex-1"
          />

          <button
            type="submit"
            disabled={!newGoal.trim()}
            className="dt-button shrink-0"
          >
            <span className="text-lg leading-none">+</span>
            Add goal
          </button>
        </form>
      </section>

      {/* GOAL LIST */}
      <section className="rounded-2xl border border-[#292938] bg-[#14141e] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Your goals</h2>

            <p className="mt-1 text-xs text-zinc-500">
              Keep moving forward, one goal at a time.
            </p>
          </div>

          <span className="rounded-full border border-violet-500/15 bg-violet-500/[0.08] px-3 py-1.5 text-xs font-medium text-violet-300">
            {goals.length} {goals.length === 1 ? "goal" : "goals"}
          </span>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700/70 bg-white/[0.015] px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl text-violet-400">
              ◎
            </div>

            <p className="mt-4 font-semibold text-zinc-200">No goals yet</p>

            <p className="mt-1 text-sm text-zinc-500">
              Create your first goal and start making progress.
            </p>
          </div>
        ) : (
          <GoalList goals={goals} onDelete={deleteGoal} onToggle={toggleGoal} />
        )}
      </section>
    </main>
  );
}
