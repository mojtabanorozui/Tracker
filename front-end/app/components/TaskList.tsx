"use client";

import { useEffect, useState } from "react";
import { useTasks, type Task } from "../lib/useTasks";

interface TaskListProps {
  tasks: Task[];
  onEdit?: (id: string, newTitle: string) => void;
  onToggle?: (id: string) => void;
  onDelete?: (id: string) => void;
  readOnly?: boolean;
}

function formatTimer(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;

  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    remaining.toString().padStart(2, "0"),
  ].join(":");
}

export default function TaskList({
  tasks,
  onToggle,
  onDelete,
  onEdit,
  readOnly = false,
}: TaskListProps) {
  const { startTimer, pauseTimer } = useTasks();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  function getElapsedTime(task: Task) {
    const saved = task.totalSeconds ?? 0;

    if (task.startedAt == null) return saved;

    const elapsed = Math.max(0, Math.floor((now - task.startedAt) / 1000));

    return saved + elapsed;
  }

  function saveEdit(id: string) {
    const title = draftTitle.trim();

    if (!title || readOnly) return;

    onEdit?.(id, title);
    setEditingId(null);
    setDraftTitle("");
  }

  if (tasks.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-700/70 bg-white/[0.015] p-6 text-center text-sm text-zinc-500">
        No tasks for this day.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => {
        const isRunning = task.startedAt != null;
        const elapsedTime = getElapsedTime(task);

        return (
          <article
            key={task.id}
            className={`group relative overflow-hidden rounded-2xl border transition-all duration-200 ${
              task.completed
                ? "border-emerald-500/15 bg-emerald-500/[0.025]"
                : isRunning
                  ? "border-violet-500/30 bg-violet-500/[0.045] shadow-[0_0_20px_rgba(139,92,246,0.04)]"
                  : "border-[#292938] bg-[#191923] hover:border-zinc-700"
            }`}
          >
            {/* Running timer indicator */}
            {isRunning && (
              <div className="absolute inset-y-0 left-0 w-0.5 bg-violet-400" />
            )}

            <div className="p-4 sm:p-5">
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Completion button */}
                <button
                  type="button"
                  disabled={readOnly || !onToggle}
                  onClick={() => onToggle?.(task.id)}
                  aria-label={
                    task.completed
                      ? `Mark ${task.title} as pending`
                      : `Complete ${task.title}`
                  }
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 disabled:cursor-not-allowed ${
                    task.completed
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-zinc-600 text-transparent hover:border-violet-400 hover:bg-violet-500/10"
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

                {/* Task title and status */}
                <div className="min-w-0 flex-1">
                  {editingId === task.id && !readOnly ? (
                    <form
                      className="flex flex-col gap-2 sm:flex-row"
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
                        aria-label="Edit task title"
                      />

                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={!draftTitle.trim()}
                          className="dt-button"
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setDraftTitle("");
                          }}
                          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p
                        className={`break-words text-sm font-semibold leading-relaxed sm:text-base ${
                          task.completed
                            ? "text-zinc-500 line-through"
                            : "text-zinc-100"
                        }`}
                      >
                        {task.title}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            task.completed
                              ? "bg-emerald-500/10 text-emerald-400"
                              : isRunning
                                ? "bg-violet-500/10 text-violet-300"
                                : "bg-white/5 text-zinc-400"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              task.completed
                                ? "bg-emerald-400"
                                : isRunning
                                  ? "animate-pulse bg-violet-400"
                                  : "bg-zinc-500"
                            }`}
                          />

                          {task.completed
                            ? "Completed"
                            : isRunning
                              ? "Focus session active"
                              : "Pending"}
                        </span>

                        {elapsedTime > 0 && (
                          <span className="text-[10px] text-zinc-600">
                            {task.completed ? "Time spent" : "Time invested"}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Edit and delete actions */}
                {!readOnly && editingId !== task.id && (
                  <div className="flex shrink-0 items-center gap-1">
                    {onEdit && (
                      <button
                        type="button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => {
                          setEditingId(task.id);
                          setDraftTitle(task.title);
                        }}
                        className="rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-500 transition hover:bg-violet-500/10 hover:text-violet-300"
                      >
                        Edit
                      </button>
                    )}

                    {onDelete && (
                      <button
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => onDelete(task.id)}
                        className="rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Timer section */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      isRunning
                        ? "bg-violet-500/10 text-violet-300"
                        : "bg-white/5 text-zinc-500"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="h-5 w-5"
                    >
                      <circle cx="12" cy="13" r="8" />
                      <path
                        d="M12 9v4l2.5 1.5M9 2h6M12 2v3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div>
                    <p className="font-mono text-sm font-semibold tabular-nums tracking-wider text-zinc-200">
                      {formatTimer(elapsedTime)}
                    </p>

                    <p className="text-[10px] text-zinc-600">Focus time</p>
                  </div>
                </div>

                {!readOnly && !task.completed && (
                  <button
                    type="button"
                    onClick={() => {
                      setNow(Date.now());

                      if (isRunning) {
                        pauseTimer(task.id);
                      } else {
                        startTimer(task.id);
                      }
                    }}
                    className={`inline-flex min-w-[100px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${
                      isRunning
                        ? "border border-amber-500/15 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                        : "border border-violet-500/15 bg-violet-500/10 text-violet-300 hover:border-violet-500/30 hover:bg-violet-500/20"
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <span className="h-2 w-2 rounded-sm bg-amber-400" />
                        Pause
                      </>
                    ) : (
                      <>
                        <span className="h-0 w-0 border-y-[5px] border-l-[7px] border-y-transparent border-l-current" />
                        Start focus
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
