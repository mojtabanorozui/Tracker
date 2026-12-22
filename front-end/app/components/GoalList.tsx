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
      <div className="rounded-2xl border border-dashed border-zinc-700/70 bg-white/[0.015] px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl text-violet-400">
          ◎
        </div>

        <h3 className="mt-4 font-semibold text-zinc-200">No goals yet</h3>

        <p className="mt-1 text-sm text-zinc-500">
          Add your first goal and start making progress.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {goals.map((goal) => (
        <article
          key={goal.id}
          className={`group relative overflow-hidden rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${
            goal.completed
              ? "border-emerald-500/15 bg-emerald-500/[0.025]"
              : "border-[#292938] bg-[#191923] hover:border-violet-500/25"
          }`}
        >
          {goal.completed && (
            <div className="absolute inset-y-0 left-0 w-0.5 bg-emerald-500/60" />
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Goal information */}
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
                  goal.completed
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-violet-500/10 text-violet-400"
                }`}
              >
                {goal.completed ? "✓" : "◎"}
              </div>

              <div className="min-w-0 flex-1">
                <p
                  className={`break-words text-sm font-semibold ${
                    goal.completed
                      ? "text-zinc-500 line-through"
                      : "text-zinc-100"
                  }`}
                >
                  {goal.title}
                </p>

                <div className="mt-1.5 flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      goal.completed ? "bg-emerald-400" : "bg-violet-400"
                    }`}
                  />

                  <span
                    className={`text-[10px] font-medium ${
                      goal.completed ? "text-emerald-400" : "text-zinc-500"
                    }`}
                  >
                    {goal.completed ? "Completed" : "In progress"}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:shrink-0">
              <button
                type="button"
                onClick={() => onToggle(goal.id)}
                className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:flex-none ${
                  goal.completed
                    ? "border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                    : "border border-violet-500/20 bg-violet-500/10 text-violet-300 hover:border-violet-500/40 hover:bg-violet-500/20"
                }`}
              >
                {goal.completed ? "Undo completion" : "Complete goal"}
              </button>

              <button
                type="button"
                onClick={() => onDelete(goal.id)}
                aria-label={`Delete ${goal.title}`}
                className="rounded-xl border border-transparent px-3 py-2.5 text-xs font-medium text-zinc-500 transition hover:border-red-500/15 hover:bg-red-500/10 hover:text-red-400"
              >
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
