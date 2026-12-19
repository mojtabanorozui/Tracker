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
    <div className="space-y-8">
      {/* Header */}
      <header>
        <p className="text-sm font-medium text-violet-400">
          Personal development
        </p>

        <h1 className="mt-2 text-4xl font-bold tracking-tight">Goals</h1>

        <p className="mt-2 text-zinc-400">
          Define what matters. Work toward something bigger.
        </p>
      </header>

      {/* Progress overview */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#24183d] via-[#191522] to-[#15151d] p-6 md:p-8">
        <div className="relative grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-medium text-violet-300">
              Overall achievement
            </p>

            <h2 className="mt-3 text-5xl font-bold">{progress}%</h2>

            <p className="mt-3 text-sm text-zinc-400">
              {completedGoals} of {goals.length} goals completed
            </p>

            <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/5 bg-white/[0.04] p-5">
              <p className="text-sm text-zinc-400">Active goals</p>
              <p className="mt-3 text-3xl font-bold text-amber-400">
                {pendingGoals}
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.04] p-5">
              <p className="text-sm text-zinc-400">Completed</p>
              <p className="mt-3 text-3xl font-bold text-emerald-400">
                {completedGoals}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Add goal */}
      <section className="dt-card">
        <div>
          <h2 className="text-xl font-semibold">Create a new goal</h2>

          <p className="mt-1 text-sm text-zinc-400">
            What do you want to accomplish?
          </p>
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
            + Add goal
          </button>
        </form>
      </section>

      {/* Goal list */}
      <section className="dt-card">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Your goals</h2>

            <p className="mt-1 text-sm text-zinc-400">
              Keep moving forward, one goal at a time.
            </p>
          </div>

          <span className="rounded-full bg-white/5 px-3 py-1 text-sm text-zinc-400">
            {goals.length} total
          </span>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700 px-4 py-10 text-center">
            <div className="text-3xl text-violet-400">◎</div>

            <p className="mt-3 font-medium text-zinc-300">No goals yet</p>

            <p className="mt-1 text-sm text-zinc-500">
              Create your first goal and start making progress.
            </p>
          </div>
        ) : (
          <GoalList goals={goals} onDelete={deleteGoal} onToggle={toggleGoal} />
        )}
      </section>
    </div>
  );
}
