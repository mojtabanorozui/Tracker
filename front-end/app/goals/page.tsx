"use client";

import { useState } from "react";
import GoalList from "../components/GoalList";
import { useGoals } from "../lib/useGoals";

export default function GoalsPage() {
  const { goals, addGoal, toggleGoal, deleteGoal } = useGoals();
  const [newGoal, setNewGoal] = useState("");

  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Goals</h2>
        <p className="mt-2 text-zinc-400">The outcomes you are working toward.</p>
      </header>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addGoal(newGoal);
                setNewGoal("");
              }
            }}
            placeholder="Enter a new goal..."
            className="flex-1 rounded-lg bg-zinc-800 p-3 text-white outline-none"
          />

          <button
            onClick={() => {
              addGoal(newGoal);
              setNewGoal("");
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500"
          >
            Add Goal
          </button>
        </div>

        <div className="mt-6">
          {goals.length === 0 ? (
            <p className="text-zinc-400">No goals yet.</p>
          ) : (
            <GoalList goals={goals} onDelete={deleteGoal} onToggle={toggleGoal} />
          )}
        </div>
      </section>
    </main>
  );
}
