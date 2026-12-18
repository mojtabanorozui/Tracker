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
  const [historyLoaded, setHistoryLoaded] = useState(false);

  useEffect(() => {
    const savedDate = localStorage.getItem("nofapStartDate");

    const initialDate = savedDate ? new Date(savedDate) : new Date();

    if (!savedDate) {
      localStorage.setItem("nofapStartDate", initialDate.toISOString());
    }

    setStartDate(initialDate);
    setNow(new Date());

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
          Math.round(
            ((days - currentRankDay) / (nextRankDay - currentRankDay)) * 100,
          ),
        );
  useEffect(() => {
    if (!startDate) return;
    if (!historyLoaded) return;

    const savedRank = localStorage.getItem("nofapRankIndex");
    const savedHistory = localStorage.getItem("nofapAchievementHistory");

    if (savedHistory) {
      setAchievementHistory(JSON.parse(savedHistory));
    }

    setHistoryLoaded(true);
    if (savedRank === null) {
      localStorage.setItem("nofapRankIndex", String(rankIndex));
      return;
    }

    const previousRank = Number(savedRank);
    if (rankIndex > previousRank) {
      setRankUpMessage(`🏆 NEW RANK UNLOCKED: ${currentRank}!`);

      const updatedHistory = [...achievementHistory, currentRank];

      setAchievementHistory(updatedHistory);

      localStorage.setItem(
        "nofapAchievementHistory",
        JSON.stringify(updatedHistory),
      );
    }

    if (rankIndex < previousRank) {
      setRankUpMessage("");
    }

    localStorage.setItem("nofapRankIndex", String(rankIndex));
  }, [rankIndex, startDate, currentRank, achievementHistory, historyLoaded]);
  // Timer calculations
  const hours = Math.floor((elapsedTime % 86400) / 3600);
  const minutes = Math.floor((elapsedTime % 3600) / 60);
  const seconds = elapsedTime % 60;

  // Reset function
  function resetStreak() {
    const confirmed = window.confirm(
      "Are you sure? Your streak will reset to zero.",
    );

    if (!confirmed) return;

    const newStartDate = new Date();
    setRankUpMessage("");

    localStorage.setItem("nofapStartDate", newStartDate.toISOString());

    setStartDate(newStartDate);
    setNow(newStartDate);
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-blue-500/60 bg-gradient-to-b from-slate-900 via-slate-950 to-black p-5 text-center text-white shadow-xl shadow-blue-900/30">
      <h2 className="mb-6 text-2xl font-bold text-blue-400">NOFAP CHALLENGE</h2>

      {rankUpMessage && (
        <div className="relative mb-6 overflow-hidden rounded-2xl border-2 border-yellow-400 bg-gradient-to-br from-yellow-500/20 via-slate-900 to-blue-900/30 p-5 shadow-lg shadow-yellow-500/20 animate-bounce">
          <div className="text-4xl">🏆 👑 🏆</div>

          <p className="mt-3 text-xs font-bold tracking-[0.3em] text-yellow-300">
            ACHIEVEMENT UNLOCKED
          </p>

          <h3 className="mt-2 text-2xl font-black text-yellow-400">
            {currentRank}
          </h3>

          <p className="mt-2 text-sm text-white">LEVEL {currentLevel} / 50</p>

          <p className="mt-2 text-sm text-yellow-100">
            Keep going. Youre getting stronger!
          </p>

          <button
            onClick={() => setRankUpMessage("")}
            className="mt-4 rounded-lg bg-yellow-500 px-4 py-2 text-sm font-bold text-black hover:bg-yellow-400"
          >
            Awesome!
          </button>
        </div>
      )}

      {/* GigaChad placeholder */}
      <div className="relative mx-auto mb-6 h-48 w-48 overflow-hidden rounded-full border-4 border-blue-500 shadow-lg shadow-blue-500/30">
        <Image
          src="/gigachad.png"
          alt="GigaChad"
          fill
          sizes="192px"
          loading="eager"
          className="object-cover"
        />
      </div>
      {/* Streak */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-300">
          YOUR CURRENT STREAK
        </h3>

        <p className="mt-2 text-5xl font-black tracking-tight text-blue-400 drop-shadow-[0_0_12px_rgba(59,130,246,0.8)]">
          {days} Days
        </p>
      </div>
      {/* Rank */}
      <div className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-4">
        <p className="text-xs font-bold tracking-[0.3em] text-slate-400">
          👑 CURRENT RANK 👑
        </p>

        <h3 className="mt-3 text-3xl font-black tracking-wide text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]">
          {currentRank}
        </h3>

        <p className="mt-2 font-semibold text-white">
          Level {currentLevel} / 50
        </p>

        <p className="mt-3 text-sm text-blue-300">
          {days >= 365
            ? "Maximum rank achieved!"
            : `${nextRankDay - days} days until next rank`}
        </p>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-300 shadow-[0_0_12px_rgba(59,130,246,0.8)] transition-all duration-700"
            style={{ width: `${progressToNextRank}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {progressToNextRank}% to next level
        </p>
      </div>
      {/* Timer */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { value: hours, label: "Hours" },
          { value: minutes, label: "Minutes" },
          { value: seconds, label: "Seconds" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-blue-500/30 bg-slate-900 p-3 shadow-lg shadow-blue-950/30"
          >
            <p className="text-3xl font-black text-white">
              {String(item.value).padStart(2, "0")}
            </p>
            <p className="mt-1 text-xs text-blue-300">{item.label}</p>
          </div>
        ))}
      </div>
      {/* Achievement History */}
      <div className="mt-6 rounded-xl border border-blue-500/30 bg-slate-900 p-4 text-left">
        <h3 className="mb-4 text-lg font-bold text-blue-400">
          🏆 ACHIEVEMENT HISTORY
        </h3>

        {achievementHistory.length === 0 ? (
          <p className="text-sm text-slate-400">
            No achievements unlocked yet.
          </p>
        ) : (
          <div className="space-y-2">
            {achievementHistory.map((rank, index) => (
              <div
                key={`${rank}-${index}`}
                className="flex items-center justify-between rounded-lg bg-slate-800 p-3"
              >
                <span className="font-semibold text-yellow-400">👑 {rank}</span>

                <span className="text-xs text-slate-400">
                  LEVEL {ranks.indexOf(rank) + 1}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Reset button */}
      <button
        onClick={resetStreak}
        className="mt-6 w-full rounded-xl border border-red-500 bg-gradient-to-r from-red-700 to-red-600 px-6 py-4 font-bold text-white shadow-lg shadow-red-950/40 transition hover:scale-[1.02] hover:from-red-600 hover:to-red-500 active:scale-95"
      >
        ↻ Reset Streak
      </button>

      <p className="mt-4 text-xs italic text-slate-500">
        Discipline is the key to freedom.
      </p>
    </section>
  );
}
