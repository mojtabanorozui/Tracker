"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

interface XPContextType {
  totalXP: number;
  level: number;
  currentXP: number;
  requiredXP: number;
  progress: number;
  loaded: boolean;
  addXP: (amount: number) => void;
}

const XPContext = createContext<XPContextType | null>(null);

export function XPProvider({ children }: { children: ReactNode }) {
  const [totalXP, setTotalXP] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Load saved XP
  useEffect(() => {
    try {
      const savedXP = localStorage.getItem("daytrack_xp");

      if (savedXP) {
        setTotalXP(Number(savedXP) || 0);
      }
    } catch (error) {
      console.error("Could not load XP:", error);
    }

    setLoaded(true);
  }, []);

  // Save XP
  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("daytrack_xp", String(totalXP));
  }, [totalXP, loaded]);

  function addXP(amount: number) {
    if (amount <= 0) return;

    setTotalXP((current) => current + amount);
  }

  // Level calculation
  const requiredXP = 100;
  const level = Math.floor(totalXP / requiredXP) + 1;
  const currentXP = totalXP % requiredXP;

  const progress = (currentXP / requiredXP) * 100;

  return (
    <XPContext.Provider
      value={{
        totalXP,
        level,
        currentXP,
        requiredXP,
        progress,
        loaded,
        addXP,
      }}
    >
      {children}
    </XPContext.Provider>
  );
}

export function useXP() {
  const context = useContext(XPContext);

  if (!context) {
    throw new Error("useXP must be used inside XPProvider");
  }

  return context;
}
