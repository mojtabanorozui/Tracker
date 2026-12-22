"use client";

import { useTasks } from "../lib/useTasks";

export default function StreakCard() {
  const { currentStreak, longestStreak, streakMilestone, loaded } = useTasks();

  if (!loaded) return null;

  const milestones = [3, 7, 14, 30, 100];

  const nextMilestone = milestones.find((m) => m > currentStreak) ?? 100;

  const progress = Math.min((currentStreak / nextMilestone) * 100, 100);

  return (
    <div className="rounded-2xl border border-orange-500/30 bg-zinc-900 p-6 text-white">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">🔥 Productivity Streak</h2>
      </div>

      <div className="mb-4">
        <p className="text-5xl font-bold text-orange-400">{currentStreak}</p>

        <p className="text-sm text-zinc-400">Current streak (days)</p>
      </div>

      <div className="mb-4">
        <div className="mb-2 flex justify-between text-sm">
          <span>Next milestone</span>

          <span>
            {currentStreak}/{nextMilestone}
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-zinc-700">
          <div
            className="h-full rounded-full bg-orange-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex justify-between border-t border-zinc-700 pt-4">
        <span className="text-zinc-400">🏆 Personal record</span>

        <span className="font-bold">{longestStreak} days</span>
      </div>

      {streakMilestone > 0 && (
        <div className="mt-4 rounded-lg bg-orange-500/15 p-3 text-center text-orange-400">
          ⭐ {streakMilestone}-day milestone unlocked!
        </div>
      )}
    </div>
  );
}
