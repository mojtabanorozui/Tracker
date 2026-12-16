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
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <div
          key={task.id}
          onClick={() => onToggle(task.id)}
          className="flex items-center justify-between rounded-lg bg-zinc-800 p-4 cursor-pointer"
        >
          {editingId === task.id ? (
            <input
              value={task.title}
              onChange={(e) => onEdit(task.id, e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="rounded bg-zinc-700 px-2 py-1 text-white"
              onBlur={() => setEditingId(null)}
            />
          ) : (
            <span
              className={
                task.completed ? "text-zinc-500 line-through" : "text-white"
              }
            >
              {task.title}
            </span>
          )}

          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-400">
              {task.completed ? "Completed" : "Pending"}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingId(task.id);
              }}
              className="text-blue-400 hover:text-blue-300"
            >
              Edit
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="text-red-400 hover:text-red-300"
            >
              <div className="flex items-center gap-3"></div>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
