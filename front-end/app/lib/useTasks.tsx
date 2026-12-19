"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
}

interface TasksContextType {
  tasks: Task[];
  loaded: boolean;
  completedTasks: number;
  totalTasks: number;
  pendingTasks: number;
  dailyProgress: number;
  addTask: (title: string) => void;
  toggleTask: (id: number) => void;
  editTask: (id: number, newTitle: string) => void;
  deleteTask: (id: number) => void;
}

interface ActivityRecord {
  completedTasks: number;
  totalTasks: number;
}

type ActivityData = Record<string, ActivityRecord>;

const defaultTasks: Task[] = [
  { id: 1, title: "Study NestJS", completed: false },
  { id: 2, title: "Study Next.js", completed: false },
  { id: 3, title: "Go to the gym", completed: true },
];

const TasksContext = createContext<TasksContextType | null>(null);

function todayKey() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("daytrack_tasks");

      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.error("Could not load saved tasks:", error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem("daytrack_tasks", JSON.stringify(tasks));

      const savedActivity = localStorage.getItem("daytrack_activity");

      const activity: ActivityData = savedActivity
        ? JSON.parse(savedActivity)
        : {};

      activity[todayKey()] = {
        completedTasks: tasks.filter((task) => task.completed).length,
        totalTasks: tasks.length,
      };

      localStorage.setItem("daytrack_activity", JSON.stringify(activity));
    } catch (error) {
      console.error("Could not save tasks:", error);
    }
  }, [tasks, loaded]);

  function toggleTask(id: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function editTask(id: number, newTitle: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, title: newTitle } : task,
      ),
    );
  }

  function addTask(title: string) {
    const trimmed = title.trim();

    if (!trimmed) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: trimmed,
        completed: false,
      },
    ]);
  }

  function deleteTask(id: number) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const pendingTasks = totalTasks - completedTasks;

  const dailyProgress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <TasksContext.Provider
      value={{
        tasks,
        loaded,
        completedTasks,
        totalTasks,
        pendingTasks,
        dailyProgress,
        addTask,
        toggleTask,
        editTask,
        deleteTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);

  if (!context) {
    throw new Error("useTasks must be used inside TasksProvider");
  }

  return context;
}
