"use client";

import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type ScreenEntry = {
  id: string;
  app: string;
  minutes: number;
  date: string;
};

type ApiScreenEntry = {
  id: string;
  user_id: string;
  app_name: string;
  duration: number;
  date: string;
  created_at: string;
};

type ActiveTimer = {
  entryId: string;
  startedAt: number;
};

const API_URL = "http://localhost:3001";

async function screenTimeRequest<T>(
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

    throw new Error(
      Array.isArray(result?.message)
        ? result.message.join(", ")
        : result?.message || `Request failed: ${response.status}`,
    );
  }

  if (response.status === 204) return null as T;

  return response.json();
}

function reportError(error: unknown) {
  console.error("DayTrack Screen Time error:", error);

  window.alert(
    error instanceof Error ? error.message : "Something went wrong.",
  );
}

function mapEntry(entry: ApiScreenEntry): ScreenEntry {
  return {
    id: entry.id,
    app: entry.app_name,
    minutes: entry.duration,
    date: entry.date,
  };
}

export function useScreenTime() {
  const [entries, setEntries] = useState<ScreenEntry[]>([]);
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load records from Supabase through NestJS.
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const remoteEntries =
          await screenTimeRequest<ApiScreenEntry[]>("/screen-time");

        if (cancelled) return;

        setEntries(remoteEntries.map(mapEntry));

        const savedTimer = localStorage.getItem("screenEntryTimer");

        if (savedTimer) {
          const parsed: ActiveTimer = JSON.parse(savedTimer);

          if (remoteEntries.some((entry) => entry.id === parsed.entryId)) {
            setActiveTimer(parsed);
          } else {
            localStorage.removeItem("screenEntryTimer");
          }
        }
      } catch (error) {
        if (!cancelled) reportError(error);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the active timer in localStorage.
  useEffect(() => {
    if (!loaded) return;

    if (activeTimer) {
      localStorage.setItem("screenEntryTimer", JSON.stringify(activeTimer));
    } else {
      localStorage.removeItem("screenEntryTimer");
    }
  }, [activeTimer, loaded]);

  // Update the active timer every second.
  useEffect(() => {
    if (!activeTimer) {
      setActiveSeconds(0);
      return;
    }

    function updateTimer() {
      setActiveSeconds(Math.floor((Date.now() - activeTimer.startedAt) / 1000));
    }

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [activeTimer]);

  // Add a new app usage record.
  async function addEntry(app: string, minutes: number): Promise<boolean> {
    if (!app.trim() || !Number.isInteger(minutes) || minutes <= 0) {
      return false;
    }

    try {
      const created = await screenTimeRequest<ApiScreenEntry>(
        "/screen-time",
        "POST",
        {
          app_name: app.trim(),
          duration: minutes,
        },
      );

      setEntries((previous) => [...previous, mapEntry(created)]);

      return true;
    } catch (error) {
      reportError(error);
      return false;
    }
  }

  // Delete an app usage record.
  async function deleteEntry(id: string) {
    if (activeTimer?.entryId === id) {
      window.alert("Stop the timer before deleting this entry.");
      return;
    }

    try {
      await screenTimeRequest<ApiScreenEntry>(`/screen-time/${id}`, "DELETE");

      setEntries((previous) => previous.filter((entry) => entry.id !== id));
    } catch (error) {
      reportError(error);
    }
  }

  // Start a timer for a particular entry.
  function startEntryTimer(entryId: string) {
    if (activeTimer || saving) return;

    setActiveTimer({
      entryId,
      startedAt: Date.now(),
    });
  }

  // Stop the timer and add elapsed minutes to the existing record.
  async function stopEntryTimer() {
    if (!activeTimer || saving) return;

    const entry = entries.find((item) => item.id === activeTimer.entryId);

    if (!entry) return;

    const elapsedSeconds = Math.floor(
      (Date.now() - activeTimer.startedAt) / 1000,
    );

    const additionalMinutes = Math.ceil(elapsedSeconds / 60);

    if (additionalMinutes <= 0) return;

    setSaving(true);

    try {
      const updated = await screenTimeRequest<ApiScreenEntry>(
        `/screen-time/${entry.id}`,
        "PATCH",
        {
          duration: entry.minutes + additionalMinutes,
        },
      );

      setEntries((previous) =>
        previous.map((item) =>
          item.id === entry.id ? mapEntry(updated) : item,
        ),
      );

      setActiveTimer(null);
    } catch (error) {
      reportError(error);
    } finally {
      setSaving(false);
    }
  }

  return {
    entries,
    activeTimer,
    activeSeconds,
    loaded,
    saving,
    addEntry,
    deleteEntry,
    startEntryTimer,
    stopEntryTimer,
  };
}
