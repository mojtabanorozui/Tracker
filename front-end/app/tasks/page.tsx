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

  return (
    <div className="space-y-8">
      {/* Page header */}
      <header>
        <p className="text-sm font-medium text-violet-400">Workspace</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Tasks</h1>
        <p className="mt-2 text-zinc-400">
          Plan your day and keep track of what’s done.
        </p>
      </header>

      {/* Task statistics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="dt-card">
          <p className="text-sm text-zinc-400">Total tasks</p>
          <p className="mt-2 text-3xl font-bold">{totalTasks}</p>
        </div>

        <div className="dt-card">
          <p className="text-sm text-zinc-400">Completed</p>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {completedTasks}
          </p>
        </div>

        <div className="dt-card">
          <p className="text-sm text-zinc-400">Pending</p>
          <p className="mt-2 text-3xl font-bold text-amber-400">
            {pendingTasks}
          </p>
        </div>

        <div className="dt-card">
          <p className="text-sm text-zinc-400">Progress</p>
          <p className="mt-2 text-3xl font-bold text-violet-400">{progress}%</p>
        </div>
      </section>

      {/* Progress bar */}
      <section className="dt-card">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-semibold">Task progress</h2>
          <span className="text-sm text-violet-300">
            {completedTasks} / {totalTasks}
          </span>
        </div>

        <div
          className="dt-progress"
          role="progressbar"
          aria-label="Task progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div className="dt-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </section>

      {/* Add a task */}
      <section className="dt-card">
        <h2 className="text-xl font-semibold">Add a task</h2>

        <form
          className="mt-4 flex flex-col gap-3 sm:flex-row"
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
            placeholder="What do you need to get done?"
            className="dt-input min-w-0 flex-1"
          />

          <button
            type="submit"
            disabled={!newTask.trim()}
            className="dt-button shrink-0"
          >
            + Add task
          </button>
        </form>
      </section>

      {/* Task list */}
      <section className="dt-card">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Your tasks</h2>
          <span className="rounded-full bg-white/5 px-3 py-1 text-sm text-zinc-400">
            {tasks.length} total
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700 px-4 py-10 text-center">
            <p className="font-medium text-zinc-300">No tasks yet</p>
            <p className="mt-1 text-sm text-zinc-500">
              Add your first task above to get started.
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
    </div>
  );
}
