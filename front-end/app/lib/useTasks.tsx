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
  totalSeconds?: number;
  startedAt?: number | null;
}

export interface FocusSession {
  id: string;
  taskId: number;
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
  toggleTask: (id: number) => void;
  editTask: (id: number, title: string) => void;
  deleteTask: (id: number) => void;
  carryTask: (date: string, id: number) => void;

  startTimer: (id: number) => void;
  pauseTimer: (id: number) => void;
}

const TasksContext = createContext<TasksContextType | null>(null);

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

// Stop a timer and create a focus session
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

  // Prevent duplicate sessions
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

  // Load saved tasks and focus sessions
  useEffect(() => {
    const todayDate = dateKey(new Date());

    try {
      const savedHistory = localStorage.getItem("daytrack_task_history");

      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      } else {
        const oldTasks = localStorage.getItem("daytrack_tasks");

        if (oldTasks) {
          setHistory({
            [todayDate]: JSON.parse(oldTasks),
          });
        }
      }

      const savedSessions = localStorage.getItem("daytrack_focus_sessions");

      if (savedSessions) {
        setFocusSessions(JSON.parse(savedSessions));
      }
    } catch (error) {
      console.error("Could not load DayTrack data:", error);
    }

    setToday(todayDate);
    setLoaded(true);
  }, []);

  // Save task history and activity statistics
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

  // Save focus session history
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

  // Automatically switch days at midnight
  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = dateKey(new Date());

      setToday((previous) => {
        if (previous !== currentDate) {
          return currentDate;
        }

        return previous;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Stop unfinished timers and save their sessions when the day changes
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

      if (historyChanged) {
        updatedHistory[date] = updatedTasks;
      }
    }

    if (historyChanged) {
      setHistory(updatedHistory);
    }

    if (sessionsChanged) {
      setFocusSessions(updatedSessions);
    }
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

  function addTask(title: string) {
    const trimmed = title.trim();

    if (!trimmed) return;

    updateTasks((current) => [
      ...current,
      {
        id: Date.now(),
        title: trimmed,
        completed: false,
        totalSeconds: 0,
        startedAt: null,
      },
    ]);
  }

  function toggleTask(id: number) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];

    const updatedTasks = currentTasks.map((task) => {
      if (task.id !== id) return task;

      const result = stopTaskTimer(task);

      if (result.session) {
        setFocusSessions((current) => addSession(current, result.session!));
      }

      return {
        ...result.task,
        completed: !task.completed,
      };
    });

    setToday(currentDate);
    setHistory((current) => ({
      ...current,
      [currentDate]: updatedTasks,
    }));
  }

  function editTask(id: number, title: string) {
    if (!title.trim()) return;

    updateTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, title: title.trim() } : task,
      ),
    );
  }

  function deleteTask(id: number) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];
    const target = currentTasks.find((task) => task.id === id);

    if (target) {
      const result = stopTaskTimer(target);

      if (result.session) {
        setFocusSessions((current) => addSession(current, result.session!));
      }
    }

    setToday(currentDate);
    setHistory((current) => ({
      ...current,
      [currentDate]: (current[currentDate] ?? []).filter(
        (task) => task.id !== id,
      ),
    }));
  }

  // Copy an unfinished task to today
  function carryTask(date: string, id: number) {
    const currentDate = dateKey(new Date());
    const task = history[date]?.find((item) => item.id === id);

    if (!task || task.completed || date === currentDate) return;

    setToday(currentDate);

    setHistory((current) => ({
      ...current,
      [currentDate]: [
        ...(current[currentDate] ?? []),
        {
          id: Date.now(),
          title: task.title,
          completed: false,
          totalSeconds: 0,
          startedAt: null,
        },
      ],
    }));
  }

  // Start one timer and automatically pause all other task timers
  function startTimer(id: number) {
    const currentDate = dateKey(new Date());
    const currentTasks = history[currentDate] ?? [];
    const targetTask = currentTasks.find((task) => task.id === id);

    if (!targetTask || targetTask.completed) return;

    const now = Date.now();
    const updatedSessions = { ...focusSessions };

    const updatedTasks = currentTasks.map((task) => {
      if (task.id === id) {
        return task.startedAt != null ? task : { ...task, startedAt: now };
      }

      const result = stopTaskTimer(task);

      if (result.session) {
        const nextSessions = addSession(updatedSessions, result.session);

        Object.assign(updatedSessions, nextSessions);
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

  // Pause a task timer
  function pauseTimer(id: number) {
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

  // Daily statistics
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
