"use client";

import { supabase } from "./supabase";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  totalSeconds?: number;
  startedAt?: number | null;
  created_at?: string;
}

export interface FocusSession {
  id: string;
  taskId: string;
  taskTitle: string;
  date: string;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
}

type TaskHistory = Record<string, Task[]>;
type FocusSessionHistory = Record<string, FocusSession[]>;

interface TasksContextType {
  tasks: Task[];
  taskHistory: TaskHistory;
  focusSessions: FocusSessionHistory;
  today: string;
  loaded: boolean;

  completedTasks: number;
  totalTasks: number;
  pendingTasks: number;
  dailyProgress: number;

  currentStreak: number;
  longestStreak: number;
  streakMilestone: number;

  addTask: (title: string) => void;
  toggleTask: (id: string) => void;
  editTask: (id: string, title: string) => void;
  deleteTask: (id: string) => void;
  carryTask: (date: string, id: string) => void;

  startTimer: (id: string) => void;
  pauseTimer: (id: string) => void;
}

interface ApiTask {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

const API_URL = "http://localhost:3001";

const TasksContext = createContext<TasksContextType | null>(null);

// Get the latest Supabase token and send a request to NestJS.
async function taskRequest<T>(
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

function reportTaskError(error: unknown) {
  console.error("DayTrack task error:", error);

  const message =
    error instanceof Error ? error.message : "Something went wrong.";

  window.alert(message);
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function previousDay(date: Date) {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return previous;
}

function calculateStreaks(history: TaskHistory, today: string) {
  if (!today) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const activeDays = Object.keys(history)
    .filter((date) => history[date].some((task) => task.completed))
    .sort();

  const activeSet = new Set(activeDays);

  let currentStreak = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let previousKey = "";

  const [year, month, day] = today.split("-").map(Number);
  let date = new Date(year, month - 1, day, 12);

  if (!activeSet.has(today)) {
    date = previousDay(date);
  }

  while (activeSet.has(dateKey(date))) {
    currentStreak++;
    date = previousDay(date);
  }

  for (const key of activeDays) {
    const [y, m, d] = key.split("-").map(Number);
    const current = new Date(y, m - 1, d, 12);

    if (previousKey === dateKey(previousDay(current))) {
      runningStreak++;
    } else {
      runningStreak = 1;
    }

    longestStreak = Math.max(longestStreak, runningStreak);
    previousKey = key;
  }

  return { currentStreak, longestStreak };
}

function stopTaskTimer(
  task: Task,
  endTime: number = Date.now(),
  sessionDate?: string,
): { task: Task; session: FocusSession | null } {
  if (task.startedAt == null) {
    return { task, session: null };
  }

  const startedAt = task.startedAt;

  const elapsed = Math.max(0, Math.floor((endTime - startedAt) / 1000));

  const session: FocusSession | null =
    elapsed > 0
      ? {
          id: `${task.id}-${startedAt}`,
          taskId: task.id,
          taskTitle: task.title,
          date: sessionDate ?? dateKey(new Date(startedAt)),
          startedAt,
          endedAt: endTime,
          durationSeconds: elapsed,
        }
      : null;

  return {
    task: {
      ...task,
      totalSeconds: (task.totalSeconds ?? 0) + elapsed,
      startedAt: null,
    },
    session,
  };
}

function addSession(
  history: FocusSessionHistory,
  session: FocusSession,
): FocusSessionHistory {
  const existing = history[session.date] ?? [];

  if (existing.some((item) => item.id === session.id)) {
    return history;
  }

  return {
    ...history,
    [session.date]: [...existing, session],
  };
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<TaskHistory>({});
  const [focusSessions, setFocusSessions] = useState<FocusSessionHistory>({});

  const [today, setToday] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Load local history, then synchronize today's tasks with NestJS.
  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      const todayDate = dateKey(new Date());

      let loadedHistory: TaskHistory = {};
      let loadedSessions: FocusSessionHistory = {};

      try {
        const savedHistory = localStorage.getItem("daytrack_task_history");

        if (savedHistory) {
          loadedHistory = JSON.parse(savedHistory);
        } else {
          const oldTasks = localStorage.getItem("daytrack_tasks");

          if (oldTasks) {
            loadedHistory = {
              [todayDate]: JSON.parse(oldTasks),
            };
          }
        }

        for (const date of Object.keys(loadedHistory)) {
          loadedHistory[date] = loadedHistory[date].map((task) => ({
            ...task,
            id: String(task.id),
          }));
        }

        const savedSessions = localStorage.getItem("daytrack_focus_sessions");

        if (savedSessions) {
          loadedSessions = JSON.parse(savedSessions);

          for (const date of Object.keys(loadedSessions)) {
            loadedSessions[date] = loadedSessions[date].map((session) => ({
              ...session,
              taskId: String(session.taskId),
            }));
          }
        }
      } catch (error) {
        console.error("Could not load DayTrack data:", error);
      }

      if (cancelled) return;

      setHistory(loadedHistory);
      setFocusSessions(loadedSessions);
      setToday(todayDate);

      try {
        const remoteTasks = await taskRequest<ApiTask[]>("/tasks");

        // Migrate existing local tasks to the backend once per user.
        const { data } = await supabase.auth.getUser();
        const userId = data.user?.id;

        if (!userId) {
          throw new Error("Could not identify the logged-in user.");
        }

        const migrationKey = `daytrack_tasks_migrated_${userId}`;
        const alreadyMigrated = localStorage.getItem(migrationKey) === "true";

        if (!alreadyMigrated) {
          const localTasks = loadedHistory[todayDate] ?? [];
          const remoteIds = new Set(remoteTasks.map((task) => task.id));

          for (const localTask of localTasks) {
            if (remoteIds.has(localTask.id)) continue;

            let created = await taskRequest<ApiTask>("/tasks", "POST", {
              title: localTask.title,
            });

            if (localTask.completed) {
              created = await taskRequest<ApiTask>(
                `/tasks/${created.id}`,
                "PATCH",
                { completed: true },
              );
            }

            remoteTasks.push(created);
          }

          localStorage.setItem(migrationKey, "true");
        }

        if (cancelled) return;

        // Preserve local timer information while using backend task data.
        const localById = new Map(
          (loadedHistory[todayDate] ?? []).map((task) => [task.id, task]),
        );

        const synchronizedTasks: Task[] = remoteTasks.map((remoteTask) => {
          const localTask = localById.get(remoteTask.id);

          return {
            id: remoteTask.id,
            title: remoteTask.title,
            completed: remoteTask.completed,
            created_at: remoteTask.created_at,
            totalSeconds: localTask?.totalSeconds ?? 0,
            startedAt: localTask?.startedAt ?? null,
          };
        });

        loadedHistory = {
          ...loadedHistory,
          [todayDate]: synchronizedTasks,
        };

        setHistory(loadedHistory);
      } catch (error) {
        console.error("Could not synchronize tasks with backend:", error);

        // Keep local data available if the backend is temporarily unavailable.
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, []);

  // Save task history and activity statistics.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem("daytrack_task_history", JSON.stringify(history));

      const activity: Record<
        string,
        { completedTasks: number; totalTasks: number }
      > = {};

      for (const [date, tasks] of Object.entries(history)) {
        activity[date] = {
          completedTasks: tasks.filter((task) => task.completed).length,
          totalTasks: tasks.length,
        };
      }

      localStorage.setItem("daytrack_activity", JSON.stringify(activity));
    } catch (error) {
      console.error("Could not save task history:", error);
    }
  }, [history, loaded]);

  // Save focus session history.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        "daytrack_focus_sessions",
        JSON.stringify(focusSessions),
      );
    } catch (error) {
      console.error("Could not save focus sessions:", error);
    }
  }, [focusSessions, loaded]);

  // Automatically switch days at midnight.
  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = dateKey(new Date());

      setToday((previous) =>
        previous !== currentDate ? currentDate : previous,
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Stop unfinished timers from previous days.
  useEffect(() => {
    if (!loaded || !today) return;

    const updatedHistory = { ...history };
    let updatedSessions = { ...focusSessions };

    let historyChanged = false;
    let sessionsChanged = false;

    for (const [date, tasks] of Object.entries(history)) {
      if (date >= today) continue;

      const [year, month, day] = date.split("-").map(Number);
      const midnight = new Date(year, month - 1, day + 1).getTime();

      const updatedTasks = tasks.map((task) => {
        if (task.startedAt == null) return task;

        const result = stopTaskTimer(task, midnight, date);

        if (result.session) {
          updatedSessions = addSession(updatedSessions, result.session);

          sessionsChanged = true;
        }

        historyChanged = true;

        return result.task;
      });

      updatedHistory[date] = updatedTasks;
    }

    if (historyChanged) setHistory(updatedHistory);
    if (sessionsChanged) setFocusSessions(updatedSessions);
  }, [today, loaded]);

  const tasks = history[today] ?? [];

  function updateTasks(update: (current: Task[]) => Task[]) {
    const currentDate = dateKey(new Date());

    setToday(currentDate);

    setHistory((current) => ({
      ...current,
      [currentDate]: update(current[currentDate] ?? []),
    }));
  }

  // CREATE
  async function addTask(title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;

    try {
      const created = await taskRequest<ApiTask>("/tasks", "POST", {
        title: trimmed,
      });

      updateTasks((current) => [
        ...current,
        {
          id: created.id,
          title: created.title,
          completed: created.completed,
          created_at: created.created_at,
          totalSeconds: 0,
          startedAt: null,
        },
      ]);
    } catch (error) {
      reportTaskError(error);
    }
  }

  // TOGGLE
  async function toggleTask(id: string) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];
    const target = currentTasks.find((task) => task.id === id);

    if (!target) return;

    const newCompleted = !target.completed;

    try {
      await taskRequest<ApiTask>(`/tasks/${id}`, "PATCH", {
        completed: newCompleted,
      });

      let session: FocusSession | null = null;
      const result = stopTaskTimer(target);

      session = result.session;

      setToday(currentDate);

      setHistory((current) => ({
        ...current,
        [currentDate]: (current[currentDate] ?? []).map((task) =>
          task.id === id
            ? {
                ...result.task,
                completed: newCompleted,
              }
            : task,
        ),
      }));

      if (session) {
        setFocusSessions((current) => addSession(current, session!));
      }
    } catch (error) {
      reportTaskError(error);
    }
  }

  // UPDATE
  async function editTask(id: string, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;

    try {
      const updated = await taskRequest<ApiTask>(`/tasks/${id}`, "PATCH", {
        title: trimmed,
      });

      updateTasks((current) =>
        current.map((task) =>
          task.id === id ? { ...task, title: updated.title } : task,
        ),
      );
    } catch (error) {
      reportTaskError(error);
    }
  }

  // DELETE
  async function deleteTask(id: string) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];
    const target = currentTasks.find((task) => task.id === id);

    if (!target) return;

    try {
      await taskRequest<ApiTask>(`/tasks/${id}`, "DELETE");

      const result = stopTaskTimer(target);

      setToday(currentDate);

      setHistory((current) => ({
        ...current,
        [currentDate]: (current[currentDate] ?? []).filter(
          (task) => task.id !== id,
        ),
      }));

      if (result.session) {
        setFocusSessions((current) => addSession(current, result.session!));
      }
    } catch (error) {
      reportTaskError(error);
    }
  }

  // Copy an unfinished task to today.
  async function carryTask(date: string, id: string) {
    const currentDate = dateKey(new Date());

    const task = history[date]?.find((item) => item.id === id);

    if (!task || task.completed || date === currentDate) return;

    try {
      const created = await taskRequest<ApiTask>("/tasks", "POST", {
        title: task.title,
      });

      setToday(currentDate);

      setHistory((current) => ({
        ...current,
        [currentDate]: [
          ...(current[currentDate] ?? []),
          {
            id: created.id,
            title: created.title,
            completed: false,
            created_at: created.created_at,
            totalSeconds: 0,
            startedAt: null,
          },
        ],
      }));
    } catch (error) {
      reportTaskError(error);
    }
  }

  // Start one timer and pause all others.
  function startTimer(id: string) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];

    const targetTask = currentTasks.find((task) => task.id === id);

    if (!targetTask || targetTask.completed) return;

    const now = Date.now();
    let updatedSessions = { ...focusSessions };

    const updatedTasks = currentTasks.map((task) => {
      if (task.id === id) {
        return task.startedAt != null ? task : { ...task, startedAt: now };
      }

      const result = stopTaskTimer(task, now);

      if (result.session) {
        updatedSessions = addSession(updatedSessions, result.session);
      }

      return result.task;
    });

    setToday(currentDate);

    setHistory((current) => ({
      ...current,
      [currentDate]: updatedTasks,
    }));

    setFocusSessions(updatedSessions);
  }

  // Pause a task timer.
  function pauseTimer(id: string) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];

    const targetTask = currentTasks.find((task) => task.id === id);

    if (!targetTask) return;

    const result = stopTaskTimer(targetTask);

    setToday(currentDate);

    setHistory((current) => ({
      ...current,
      [currentDate]: (current[currentDate] ?? []).map((task) =>
        task.id === id ? result.task : task,
      ),
    }));

    if (result.session) {
      setFocusSessions((current) => addSession(current, result.session!));
    }
  }

  // Daily statistics.
  const completedTasks = tasks.filter((task) => task.completed).length;

  const totalTasks = tasks.length;
  const pendingTasks = totalTasks - completedTasks;

  const dailyProgress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const { currentStreak, longestStreak } = calculateStreaks(history, today);

  const streakMilestone =
    [100, 30, 14, 7, 3].find((milestone) => currentStreak >= milestone) ?? 0;

  return (
    <TasksContext.Provider
      value={{
        tasks,
        taskHistory: history,
        focusSessions,
        today,
        loaded,
        completedTasks,
        totalTasks,
        pendingTasks,
        dailyProgress,
        currentStreak,
        longestStreak,
        streakMilestone,
        addTask,
        toggleTask,
        editTask,
        deleteTask,
        carryTask,
        startTimer,
        pauseTimer,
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
