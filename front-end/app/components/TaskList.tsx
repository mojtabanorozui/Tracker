"use client";

import { useState } from "react";

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

interface TaskListProps {
  tasks: Task[];
  onEdit: (id: number, newTitle: string) => void;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function TaskList({
  tasks,
  onToggle,
  onDelete,
  onEdit,
}: TaskListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  function saveEdit(id: number) {
    const title = draftTitle.trim();

    if (!title) return;

    onEdit(id, title);
    setEditingId(null);
    setDraftTitle("");
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id}
          className={`group flex flex-col gap-4 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
            task.completed
              ? "border-emerald-500/10 bg-emerald-500/[0.03]"
              : "border-white/5 bg-[#1b1b24] hover:border-violet-500/30"
          }`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              aria-label={
                task.completed
                  ? `Mark ${task.title} as pending`
                  : `Complete ${task.title}`
              }
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                task.completed
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-zinc-600 hover:border-violet-400"
              }`}
            >
              {task.completed && (
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="h-4 w-4"
                >
                  <path
                    d="m4 10 4 4 8-8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>

            {editingId === task.id ? (
              <form
                className="flex min-w-0 flex-1 flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveEdit(task.id);
                }}
              >
                <input
                  autoFocus
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="dt-input min-w-0 flex-1"
                />

                <button type="submit" className="dt-button">
                  Save
                </button>

                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-xl bg-zinc-700 px-4 py-2 text-sm text-white hover:bg-zinc-600"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="min-w-0">
                <p
                  className={`break-words font-medium transition-all ${
                    task.completed
                      ? "text-zinc-500 line-through"
                      : "text-zinc-100"
                  }`}
                >
                  {task.title}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    task.completed ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  {task.completed ? "Completed" : "In progress"}
                </p>
              </div>
            )}
          </div>

          {editingId !== task.id && (
            <div className="flex items-center gap-2 sm:ml-4">
              <button
                type="button"
                onClick={() => {
                  setEditingId(task.id);
                  setDraftTitle(task.title);
                }}
                className="rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-violet-500/10 hover:text-violet-300"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
