"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Goal {
  id: number;
  title: string;
  completed: boolean;
}

interface GoalsContextType {
  goals: Goal[];
  loaded: boolean;
  completedGoals: number;
  addGoal: (title: string) => void;
  toggleGoal: (id: number) => void;
  deleteGoal: (id: number) => void;
}

const defaultGoals: Goal[] = [
  { id: 1, title: "Study TypeScript", completed: false },
  { id: 2, title: "Exercise", completed: false },
  { id: 3, title: "Read 10 pages", completed: false },
];

const GoalsContext = createContext<GoalsContextType | null>(null);

export function GoalsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>(defaultGoals);
  const [loaded, setLoaded] = useState(false);

  // Load saved goals
  useEffect(() => {
    try {
      const savedGoals = localStorage.getItem("daytrack_goals");

      if (savedGoals) {
        setGoals(JSON.parse(savedGoals));
      }
    } catch (error) {
      console.error("Could not load saved goals:", error);
    }

    setLoaded(true);
  }, []);

  // Save goals
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem("daytrack_goals", JSON.stringify(goals));
    } catch (error) {
      console.error("Could not save goals:", error);
    }
  }, [goals, loaded]);

  function toggleGoal(id: number) {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal,
      ),
    );
  }

  function addGoal(title: string) {
    const trimmed = title.trim();

    if (!trimmed) return;

    setGoals((current) => [
      ...current,
      {
        id: Date.now(),
        title: trimmed,
        completed: false,
      },
    ]);
  }

  function deleteGoal(id: number) {
    setGoals((current) => current.filter((goal) => goal.id !== id));
  }

  const completedGoals = goals.filter((goal) => goal.completed).length;

  return (
    <GoalsContext.Provider
      value={{
        goals,
        loaded,
        completedGoals,
        addGoal,
        toggleGoal,
        deleteGoal,
      }}
    >
      {children}
    </GoalsContext.Provider>
  );
}

export function useGoals() {
  const context = useContext(GoalsContext);

  if (!context) {
    throw new Error("useGoals must be used inside GoalsProvider");
  }

  return context;
}
