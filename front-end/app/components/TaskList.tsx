interface Task {
  id: number;
  title: string;
  completed: boolean;
}

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <div
          key={task.id}
          onClick={() => onToggle(task.id)}
          className="flex items-center justify-between rounded-lg bg-zinc-800 p-4 cursor-pointer"
        >
          <span
            className={
              task.completed ? "text-zinc-500 line-through" : "text-white"
            }
          >
            {task.title}
          </span>

          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-400">
              {task.completed ? "Completed" : "Pending"}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="text-red-400 hover:text-red-300"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
