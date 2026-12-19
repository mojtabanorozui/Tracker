"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const ranks = [
  "NOOB",
  "BEGINNER",
  "ROOKIE",
  "NOVICE",
  "TRAINEE",
  "APPRENTICE",
  "FIGHTER",
  "SURVIVOR",
  "DISCIPLINED",
  "FOCUSED",
  "RISING WARRIOR",
  "BRAVE HEART",
  "IRON WILL",
  "DETERMINED",
  "HARDCORE",
  "WARRIOR",
  "ELITE WARRIOR",
  "UNBREAKABLE",
  "FEARLESS",
  "CHAMPION",
  "VETERAN",
  "MASTER",
  "IRON MASTER",
  "BEAST",
  "ALPHA",
  "SUPERIOR",
  "COMMANDER",
  "CONQUEROR",
  "ELITE",
  "PHENOMENAL",
  "LEGENDARY",
  "IMMORTAL",
  "TITAN",
  "MONSTER",
  "DEMON",
  "OVERLORD",
  "GRANDMASTER",
  "ASCENDED",
  "TRANSCENDENT",
  "MYTHICAL",
  "DIVINE",
  "CELESTIAL",
  "SUPREME",
  "ETERNAL",
  "ENLIGHTENED",
  "GODLIKE",
  "UNSTOPPABLE",
  "THE CHOSEN ONE",
  "GOAT",
  "GOD",
];

export default function NoFapTracker() {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [rankUpMessage, setRankUpMessage] = useState("");
  const [achievementHistory, setAchievementHistory] = useState<string[]>([]);
  const [previousRank, setPreviousRank] = useState<number | null>(null);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Load saved data
  useEffect(() => {
    const savedDate = localStorage.getItem("nofapStartDate");
    const initialDate = savedDate ? new Date(savedDate) : new Date();

    if (!savedDate) {
      localStorage.setItem("nofapStartDate", initialDate.toISOString());
    }

    const savedHistory = localStorage.getItem("nofapAchievementHistory");
    const savedRank = localStorage.getItem("nofapRankIndex");

    if (savedHistory) {
      try {
        setAchievementHistory(JSON.parse(savedHistory));
      } catch {
        setAchievementHistory([]);
      }
    }

    setPreviousRank(savedRank === null ? null : Number(savedRank));
    setStartDate(initialDate);
    setNow(new Date());
    setHistoryLoaded(true);

    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const elapsedTime =
    startDate && now
      ? Math.max(0, Math.floor((now.getTime() - startDate.getTime()) / 1000))
      : 0;

  const days = Math.floor(elapsedTime / 86400);

  // Rank calculations
  const rankIndex = Math.min(
    ranks.length - 1,
    Math.floor((days / 365) * (ranks.length - 1)),
  );

  const currentRank = ranks[rankIndex];
  const currentLevel = rankIndex + 1;

  const currentRankDay = Math.ceil((rankIndex / 49) * 365);
  const nextRankDay = Math.ceil(((rankIndex + 1) / 49) * 365);

  const progressToNextRank =
    days >= 365
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((days - currentRankDay) / (nextRankDay - currentRankDay)) * 100,
            ),
          ),
        );

  // Detect rank upgrades
  useEffect(() => {
    if (!startDate || !historyLoaded) return;

    if (previousRank === null) {
      localStorage.setItem("nofapRankIndex", String(rankIndex));
      setPreviousRank(rankIndex);
      return;
    }

    if (rankIndex > previousRank) {
      const updatedHistory = [
        ...achievementHistory,
        ...ranks.slice(previousRank + 1, rankIndex + 1),
      ];

      setAchievementHistory(updatedHistory);
      localStorage.setItem(
        "nofapAchievementHistory",
        JSON.stringify(updatedHistory),
      );

      setRankUpMessage(`NEW RANK UNLOCKED: ${currentRank}!`);
    }

    localStorage.setItem("nofapRankIndex", String(rankIndex));
    setPreviousRank(rankIndex);
  }, [
    rankIndex,
    startDate,
    historyLoaded,
    previousRank,
    currentRank,
    achievementHistory,
  ]);

  // Timer
  const hours = Math.floor((elapsedTime % 86400) / 3600);
  const minutes = Math.floor((elapsedTime % 3600) / 60);
  const seconds = elapsedTime % 60;

  function resetStreak() {
    const confirmed = window.confirm(
      "Are you sure? Your current streak will reset to zero.",
    );

    if (!confirmed) return;

    const newStartDate = new Date();

    setStartDate(newStartDate);
    setNow(newStartDate);
    setRankUpMessage("");
    setPreviousRank(0);

    localStorage.setItem("nofapStartDate", newStartDate.toISOString());
    localStorage.setItem("nofapRankIndex", "0");
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5 text-white shadow-2xl shadow-black/30 sm:p-7">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />

      <div className="relative">
        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-violet-300">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            PERSONAL CHALLENGE
          </div>

          <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
            THE DISCIPLINE ARC
          </h2>

          <p className="mt-2 text-sm text-zinc-500">
            Become stronger through consistency.
          </p>
        </div>

        {/* Achievement notification */}
        {rankUpMessage && (
          <div className="mb-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-5 text-center">
            <div className="text-4xl">🏆 👑 🏆</div>

            <p className="mt-3 text-xs font-bold tracking-[0.25em] text-yellow-500">
              ACHIEVEMENT UNLOCKED
            </p>

            <h3 className="mt-2 text-2xl font-black text-yellow-400">
              {currentRank}
            </h3>

            <p className="mt-2 text-sm text-zinc-400">
              LEVEL {currentLevel} / 50
            </p>

            <button
              onClick={() => setRankUpMessage("")}
              className="mt-4 rounded-xl bg-yellow-500 px-5 py-2 text-sm font-bold text-black transition hover:bg-yellow-400"
            >
              Awesome!
            </button>
          </div>
        )}

        {/* GigaChad image */}
        <div className="mx-auto mb-7 flex justify-center">
          <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-violet-500/70 bg-zinc-800 shadow-xl shadow-violet-900/30 sm:h-56 sm:w-56">
            <Image
              src="/gigachad.png"
              alt="GigaChad"
              fill
              sizes="224px"
              priority
              className="object-cover"
            />
          </div>
        </div>

        {/* Current streak */}
        <div className="mb-7 text-center">
          <p className="text-xs font-bold tracking-[0.25em] text-zinc-500">
            CURRENT STREAK
          </p>

          <div className="mt-2 flex items-baseline justify-center gap-2">
            <span className="text-6xl font-black tracking-tighter text-violet-400 sm:text-7xl">
              {days}
            </span>
            <span className="text-xl font-semibold text-zinc-400">DAYS</span>
          </div>

          <p className="mt-2 text-xs text-zinc-500">Every second counts.</p>
        </div>

        {/* Rank card */}
        <div className="mb-5 rounded-2xl border border-violet-500/20 bg-violet-500/[0.04] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold tracking-widest text-zinc-500">
              CURRENT RANK
            </p>
            <span className="text-xl">👑</span>
          </div>

          <h3 className="mt-3 text-center text-2xl font-black tracking-wide text-violet-300 sm:text-3xl">
            {currentRank}
          </h3>

          <p className="mt-2 text-center text-sm font-semibold text-zinc-400">
            LEVEL {currentLevel} / 50
          </p>

          <div className="mt-6 flex items-center justify-between text-xs">
            <span className="text-zinc-500">Rank progression</span>
            <span className="font-bold text-violet-300">
              {progressToNextRank}%
            </span>
          </div>

          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-700 to-violet-400 transition-all duration-700"
              style={{ width: `${progressToNextRank}%` }}
            />
          </div>

          <p className="mt-3 text-center text-xs text-zinc-500">
            {days >= 365
              ? "Maximum rank achieved. You're at GOD level."
              : `${nextRankDay - days} days until your next rank`}
          </p>
        </div>

        {/* Live timer */}
        <div className="mb-5">
          <p className="mb-3 text-center text-xs font-bold tracking-widest text-zinc-500">
            TIME ELAPSED
          </p>

          <div className="grid grid-cols-3 gap-3">
            {[
              { value: hours, label: "HOURS" },
              { value: minutes, label: "MINUTES" },
              { value: seconds, label: "SECONDS" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 text-center"
              >
                <p className="text-3xl font-black tabular-nums text-white sm:text-4xl">
                  {String(item.value).padStart(2, "0")}
                </p>
                <p className="mt-2 text-[10px] font-bold tracking-widest text-violet-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Achievement history */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-white">Achievement History</h3>
            <span className="rounded-lg bg-violet-500/10 px-2.5 py-1 text-xs font-bold text-violet-400">
              {achievementHistory.length} UNLOCKED
            </span>
          </div>

          {achievementHistory.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 py-7 text-center">
              <div className="mb-2 text-3xl">🏆</div>
              <p className="text-sm font-medium text-zinc-400">
                No achievements yet.
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Your first rank is waiting.
              </p>
            </div>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {achievementHistory.map((rank, index) => (
                <div
                  key={`${rank}-${index}`}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3"
                >
                  <span className="text-sm font-semibold text-yellow-400">
                    👑 {rank}
                  </span>

                  <span className="text-xs text-zinc-500">
                    LEVEL {ranks.indexOf(rank) + 1}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reset */}
        <button
          onClick={resetStreak}
          className="mt-6 w-full rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm font-bold text-red-400 transition hover:border-red-500/40 hover:bg-red-500/20 active:scale-[0.98]"
        >
          ↻ Reset Streak
        </button>

        <p className="mt-5 text-center text-xs italic text-zinc-600">
          Discipline is the key to freedom.
        </p>
      </div>
    </section>
  );
}
