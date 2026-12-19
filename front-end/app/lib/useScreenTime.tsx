"use client";

import { useEffect, useState } from "react";

export type ScreenEntry = {
  id: number;
  app: string;
  minutes: number;
  date: string;
};

type Timer = {
  app: string;
  startedAt: number;
};

export function useScreenTime() {
  const [entries, setEntries] = useState<ScreenEntry[]>([]);
  const [timer, setTimer] = useState<Timer | null>(null);
  const [seconds, setSeconds] = useState<number>(0);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    const savedEntries = localStorage.getItem("screenEntries");
    const savedTimer = localStorage.getItem("screenTimer");

    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }

    if (savedTimer) {
      setTimer(JSON.parse(savedTimer));
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("screenEntries", JSON.stringify(entries));

    localStorage.setItem("screenTimer", JSON.stringify(timer));
  }, [entries, timer, loaded]);

  useEffect(() => {
    if (!timer) {
      setSeconds(0);
      return;
    }

    const startedAt: number = timer.startedAt;

    function updateTimer() {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);

      setSeconds(elapsed);
    }

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  function addEntry(app: string, minutes: number) {
    if (!app.trim() || minutes <= 0) return;

    const entry: ScreenEntry = {
      id: Date.now(),
      app: app.trim(),
      minutes,
      date: new Date().toLocaleDateString("en-CA"),
    };

    setEntries((previous) => [...previous, entry]);
  }

  function deleteEntry(id: number) {
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
  }

  function startTimer(app: string) {
    if (!app.trim() || timer) return;

    setTimer({
      app: app.trim(),
      startedAt: Date.now(),
    });
  }

  function stopTimer() {
    if (!timer) return;

    const elapsed = Math.floor((Date.now() - timer.startedAt) / 1000);

    const minutes = Math.max(1, Math.ceil(elapsed / 60));

    addEntry(timer.app, minutes);
    setTimer(null);
    setSeconds(0);
  }

  return {
    entries,
    timer,
    seconds,
    addEntry,
    deleteEntry,
    startTimer,
    stopTimer,
  };
}
