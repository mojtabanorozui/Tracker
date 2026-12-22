"use client";

import { useXP } from "../lib/useXP";

export default function XPCard() {
  const { totalXP, level, currentXP, requiredXP, progress, loaded } = useXP();

  if (!loaded) return null;

  return (
    <section className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950 to-zinc-900 p-6 text-white">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">⚡ Level System</h2>

        <span className="rounded-full bg-violet-500/20 px-3 py-1 text-sm text-violet-300">
          Level {level}
        </span>
      </div>

      <p className="mt-4 text-5xl font-bold text-violet-400">{level}</p>

      <p className="text-sm text-zinc-400">Current level</p>

      <div className="mt-5 flex justify-between text-sm">
        <span>Level progress</span>
        <span>
          {currentXP}/{requiredXP} XP
        </span>
      </div>

      <div className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-400 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-5 flex justify-between border-t border-zinc-700 pt-4">
        <span className="text-zinc-400">Total XP</span>
        <span className="font-bold text-violet-300">{totalXP} XP</span>
      </div>
    </section>
  );
}
