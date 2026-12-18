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
  return (
    <div className="space-y-3">
      {goals.map((goal) => (
        <div key={goal.id}>
          <div
            key={goal.id}
            className="flex items-center justify-between rounded-lg bg-zinc-800 p-4"
          >
            <span className="font-medium">{goal.title}</span>

            <div className="flex items-center gap-3">
              <button
                onClick={() => onToggle(goal.id)}
                className="rounded-md bg-blue-600 px-3 py-2 text-sm hover:bg-blue-500"
              >
                {goal.completed ? "Completed" : "Pending"}
              </button>

              <button
                onClick={() => onDelete(goal.id)}
                className="rounded-md bg-red-600 px-3 py-2 text-sm hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
