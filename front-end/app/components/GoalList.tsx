interface Goal {
  id: number;
  title: string;
  completed: boolean;
}

interface GoalListProps {
  goals: Goal[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function GoalList({ goals, onToggle, onDelete }: GoalListProps) {
  if (goals.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-12 text-center">
        <div className="mb-3 text-3xl">🎯</div>
        <h3 className="font-semibold text-zinc-200">No goals yet</h3>
        <p className="mt-1 text-sm text-zinc-500">
          Add your first goal and start making progress.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {goals.map((goal) => (
        <div
          key={goal.id}
          className={`group flex items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
            goal.completed
              ? "border-emerald-500/20 bg-emerald-500/[0.04]"
              : "border-zinc-800 bg-zinc-900 hover:border-violet-500/40"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                goal.completed
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-violet-500/10 text-violet-400"
              }`}
            >
              {goal.completed ? "✓" : "◎"}
            </div>

            <span
              className={`truncate text-sm font-medium ${
                goal.completed ? "text-zinc-500 line-through" : "text-zinc-200"
              }`}
            >
              {goal.title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => onToggle(goal.id)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                goal.completed
                  ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                  : "bg-violet-600 text-white hover:bg-violet-500"
              }`}
            >
              {goal.completed ? "Undo" : "Complete"}
            </button>

            <button
              onClick={() => onDelete(goal.id)}
              aria-label={`Delete ${goal.title}`}
              className="rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
