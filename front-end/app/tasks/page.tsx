"use client";

import { useState } from "react";
import TaskList from "../components/TaskList";
import { useTasks } from "../lib/useTasks";

export default function TasksPage() {
  const {
    tasks,
    addTask,
    toggleTask,
    editTask,
    deleteTask,
    completedTasks,
    totalTasks,
    pendingTasks,
    dailyProgress,
  } = useTasks();

  const [newTask, setNewTask] = useState("");

  const progress = Math.min(100, Math.max(0, dailyProgress));

  function handleAddTask() {
    const title = newTask.trim();
    if (!title) return;

    addTask(title);
    setNewTask("");
  }

  const stats = [
    {
      label: "Total",
      value: totalTasks,
      color: "text-white",
    },
    {
      label: "Completed",
      value: completedTasks,
      color: "text-emerald-400",
    },
    {
      label: "Remaining",
      value: pendingTasks,
      color: "text-amber-400",
    },
    {
      label: "Progress",
      value: `${progress}%`,
      color: "text-violet-400",
    },
  ];

  return (
    <main className="mx-auto max-w-[1400px] space-y-4 pb-6">
      {/* HEADER */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Tasks<span className="text-violet-500">.</span>
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">Your daily workspace</p>
        </div>

        <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <span className="text-sm font-semibold text-white">
            {completedTasks}/{totalTasks}
          </span>
          <span className="ml-1.5 text-xs text-zinc-500">completed</span>
        </div>
      </header>

      {/* STATISTICS */}
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#14131d] px-3 py-3 transition hover:border-violet-500/20"
          >
            <span className="text-xs text-zinc-500">{stat.label}</span>

            <span className={`text-lg font-semibold ${stat.color}`}>
              {stat.value}
            </span>
          </div>
        ))}
      </section>

      {/* PROGRESS */}
      <section className="rounded-xl border border-white/[0.07] bg-[#14131d] px-3 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">
            Daily progress
          </span>
          <span className="text-xs font-semibold text-violet-400">
            {progress}%
          </span>
        </div>

        <div
          className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
          role="progressbar"
          aria-label="Daily task progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {/* ADD TASK */}
      <section className="rounded-xl border border-white/[0.07] bg-[#14131d] p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddTask();
          }}
          className="flex items-center gap-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-lg text-violet-400">
            +
          </span>

          <input
            type="text"
            aria-label="New task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a task..."
            className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-white outline-none placeholder:text-zinc-600"
          />

          <button
            type="submit"
            disabled={!newTask.trim()}
            className="shrink-0 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add task
          </button>
        </form>
      </section>

      {/* TASK LIST */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-200">Your tasks</h2>

          <span className="text-xs text-zinc-500">{tasks.length} items</span>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#14131d] px-4 py-8 text-center">
            <div className="text-xl text-violet-400">✦</div>
            <p className="mt-2 text-sm font-medium text-zinc-300">
              No tasks yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Add your first task above.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.07] bg-[#14131d] p-3">
            <TaskList
              tasks={tasks}
              onDelete={deleteTask}
              onToggle={toggleTask}
              onEdit={editTask}
            />
          </div>
        )}
      </section>
    </main>
  );
}
