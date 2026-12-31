"use client";

import { supabase } from "./supabase";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Goal {
  id: string;
  title: string;
  completed: boolean;
  created_at?: string;
}

interface ApiGoal {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

interface GoalsContextType {
  goals: Goal[];
  loaded: boolean;
  completedGoals: number;
  addGoal: (title: string) => void;
  toggleGoal: (id: string) => void;
  deleteGoal: (id: string) => void;
}

const API_URL = "http://localhost:3001";

const GoalsContext = createContext<GoalsContextType | null>(null);

// Authenticated request helper
async function goalRequest<T>(
  endpoint: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  const token = data.session?.access_token;

  if (!token) {
    throw new Error("You are not logged in. Please log in again.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);

    throw new Error(result?.message || `Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json();
}

function reportGoalError(error: unknown) {
  console.error("DayTrack goal error:", error);

  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  window.alert(message);
}

export function GoalsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load goals from NestJS and migrate old localStorage data once.
  useEffect(() => {
    let cancelled = false;

    async function loadGoals() {
      let localGoals: Goal[] = [];

      try {
        const savedGoals = localStorage.getItem("daytrack_goals");

        if (savedGoals) {
          localGoals = JSON.parse(savedGoals);
        }
      } catch (error) {
        console.error("Could not load old goals:", error);
      }

      try {
        const remoteGoals = await goalRequest<ApiGoal[]>("/goals");

        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        const userId = data.user?.id;

        if (!userId) {
          throw new Error("Could not identify the logged-in user.");
        }

        const migrationKey = `daytrack_goals_migrated_${userId}`;
        const alreadyMigrated = localStorage.getItem(migrationKey) === "true";

        const synchronizedGoals = [...remoteGoals];

        if (!alreadyMigrated) {
          // Only migrate old goals if the backend has no goals yet.
          if (synchronizedGoals.length === 0) {
            for (const localGoal of localGoals) {
              let created = await goalRequest<ApiGoal>("/goals", "POST", {
                title: localGoal.title,
              });

              if (localGoal.completed) {
                created = await goalRequest<ApiGoal>(
                  `/goals/${created.id}`,
                  "PATCH",
                  { completed: true },
                );
              }

              synchronizedGoals.push(created);
            }
          }

          localStorage.setItem(migrationKey, "true");
        }

        if (cancelled) return;

        setGoals(
          synchronizedGoals.map((goal) => ({
            id: goal.id,
            title: goal.title,
            completed: goal.completed,
            created_at: goal.created_at,
          })),
        );
      } catch (error) {
        console.error("Could not synchronize goals:", error);

        if (!cancelled) {
          reportGoalError(error);
        }
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    loadGoals();

    return () => {
      cancelled = true;
    };
  }, []);

  // CREATE
  async function addGoal(title: string) {
    const trimmed = title.trim();

    if (!trimmed) return;

    try {
      const created = await goalRequest<ApiGoal>("/goals", "POST", {
        title: trimmed,
      });

      setGoals((current) => [
        ...current,
        {
          id: created.id,
          title: created.title,
          completed: created.completed,
          created_at: created.created_at,
        },
      ]);
    } catch (error) {
      reportGoalError(error);
    }
  }

  // TOGGLE
  async function toggleGoal(id: string) {
    const target = goals.find((goal) => goal.id === id);

    if (!target) return;

    try {
      const updated = await goalRequest<ApiGoal>(`/goals/${id}`, "PATCH", {
        completed: !target.completed,
      });

      setGoals((current) =>
        current.map((goal) =>
          goal.id === id ? { ...goal, completed: updated.completed } : goal,
        ),
      );
    } catch (error) {
      reportGoalError(error);
    }
  }

  // DELETE
  async function deleteGoal(id: string) {
    try {
      await goalRequest<ApiGoal>(`/goals/${id}`, "DELETE");

      setGoals((current) => current.filter((goal) => goal.id !== id));
    } catch (error) {
      reportGoalError(error);
    }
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
