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
      label: "Total tasks",
      value: totalTasks,
      detail: "Today's workload",
      icon: "▤",
      color: "text-zinc-300",
      bg: "bg-zinc-500/10",
    },
    {
      label: "Completed",
      value: completedTasks,
      detail: "Successfully finished",
      icon: "✓",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Pending",
      value: pendingTasks,
      detail: "Still to be done",
      icon: "◷",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Progress",
      value: `${progress}%`,
      detail: "Daily completion",
      icon: "↗",
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
  ];

  return (
    <main className="mx-auto max-w-[1500px] space-y-7 pb-12">
      {/* HEADER */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            Workspace
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Tasks
          </h1>

          <p className="mt-2 text-sm text-zinc-500">
            Plan your day, focus on what matters, and get things done.
          </p>
        </div>

        <div className="rounded-xl border border-violet-500/15 bg-violet-500/[0.07] px-4 py-2.5">
          <p className="text-xs font-medium text-violet-300">
            Today&apos;s progress
          </p>
          <p className="mt-1 text-lg font-bold text-white">
            {completedTasks}
            <span className="font-medium text-zinc-500">
              {" "}
              / {totalTasks} tasks
            </span>
          </p>
        </div>
      </header>

      {/* STATISTICS */}
      <section>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292938] bg-[#14141e] p-4 transition hover:border-violet-500/20 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-zinc-500 sm:text-sm">
                  {stat.label}
                </p>

                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${stat.bg} ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>

              <p
                className={`mt-4 text-3xl font-bold tracking-tight ${stat.color}`}
              >
                {stat.value}
              </p>

              <p className="mt-1 text-[11px] text-zinc-600">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROGRESS */}
      <section className="relative overflow-hidden rounded-2xl border border-violet-500/15 bg-gradient-to-r from-[#1d1730] to-[#151420] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Daily task progress
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Every completed task moves you forward.
              </p>
            </div>

            <span className="text-xl font-bold text-violet-300">
              {progress}%
            </span>
          </div>

          <div
            className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/[0.07]"
            role="progressbar"
            aria-label="Task progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 shadow-[0_0_12px_rgba(139,92,246,0.3)] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-zinc-500">
            <span>{completedTasks} completed</span>
            <span>{pendingTasks} remaining</span>
          </div>
        </div>
      </section>

      {/* ADD TASK */}
      <section className="rounded-2xl border border-[#292938] bg-[#14141e] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/15 bg-violet-500/10 text-xl text-violet-400">
            +
          </div>

          <div>
            <h2 className="text-base font-semibold text-white">
              Create a task
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Add something you want to accomplish today.
            </p>
          </div>
        </div>

        <form
          className="mt-5 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            handleAddTask();
          }}
        >
          <input
            type="text"
            aria-label="New task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="What needs to get done?"
            className="dt-input min-w-0 flex-1"
          />

          <button
            type="submit"
            disabled={!newTask.trim()}
            className="dt-button shrink-0"
          >
            <span className="text-lg leading-none">+</span>
            Add task
          </button>
        </form>
      </section>

      {/* TASK LIST */}
      <section className="rounded-2xl border border-[#292938] bg-[#14141e] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Your tasks</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Manage your daily workload.
            </p>
          </div>

          <span className="rounded-full border border-violet-500/15 bg-violet-500/[0.08] px-3 py-1.5 text-xs font-medium text-violet-300">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700/70 bg-white/[0.015] px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl text-violet-400">
              ✓
            </div>

            <p className="mt-4 font-semibold text-zinc-200">No tasks yet</p>

            <p className="mt-1 text-sm text-zinc-500">
              Add your first task above and start making progress.
            </p>
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onDelete={deleteTask}
            onToggle={toggleTask}
            onEdit={editTask}
          />
        )}
      </section>
    </main>
  );
}
