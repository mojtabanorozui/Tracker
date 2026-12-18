"use client";

import { useState } from "react";
import TaskList from "../components/TaskList";
import { useTasks } from "../lib/useTasks";

export default function TasksPage() {
  const { tasks, addTask, toggleTask, editTask, deleteTask } = useTasks();
  const [newTask, setNewTask] = useState("");

  return (
    <main className="p-6 md:p-10">
      <header className="mb-8">
        <h2 className="text-3xl font-bold">Tasks</h2>
        <p className="mt-2 text-zinc-400">What needs to get done today.</p>
      </header>

      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addTask(newTask);
                setNewTask("");
              }
            }}
            placeholder="Enter a new task..."
            className="flex-1 rounded-lg bg-zinc-800 p-3 text-white outline-none"
          />

          <button
            onClick={() => {
              addTask(newTask);
              setNewTask("");
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500"
          >
            Add
          </button>
        </div>

        <div className="mt-6">
          {tasks.length === 0 ? (
            <p className="text-zinc-400">No tasks yet.</p>
          ) : (
            <TaskList
              tasks={tasks}
              onDelete={deleteTask}
              onToggle={toggleTask}
              onEdit={editTask}
            />
          )}
        </div>
      </section>
    </main>
  );
}
