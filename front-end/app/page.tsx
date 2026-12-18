"use client";

import { useState } from "react";
import GoalList from "./components/GoalList";
import NoFapTracker from "./components/NoFapTracker";
import TaskList from "./components/TaskList";

export default function Home() {
  const [tasks, setTasks] = useState([
    { id: 1, title: "Study NestJS", completed: false },
    { id: 2, title: "Study Next.js", completed: false },
    { id: 3, title: "Go to the gym", completed: true },
  ]);

  const [newTask, setNewTask] = useState("");

  const [goals, setGoals] = useState([
    { id: 1, title: "Study TypeScript", completed: false },
    { id: 2, title: "Exercise", completed: false },
    { id: 3, title: "Read 10 pages", completed: false },
  ]);

  const [newGoal, setNewGoal] = useState("");

  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;

  function toggleGoal(id: number) {
    setGoals(
      goals.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal,
      ),
    );
  }

  function deleteGoal(id: number) {
    setGoals(goals.filter((goal) => goal.id !== id));
  }

  function addGoal() {
    if (newGoal.trim() === "") return;

    const goal = {
      id: Date.now(),
      title: newGoal.trim(),
      completed: false,
    };

    setGoals([...goals, goal]);
    setNewGoal("");
  }

  function toggleTask(id: number) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function editTask(id: number, newTitle: string) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, title: newTitle } : task,
      ),
    );
  }

  function addTask() {
    if (newTask.trim() === "") return;

    const task = {
      id: Date.now(),
      title: newTask.trim(),
      completed: false,
    };

    setTasks([...tasks, task]);
    setNewTask("");
  }

  function deleteTask(id: number) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  const dailyProgress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const progressColor =
    dailyProgress < 40
      ? "bg-red-500"
      : dailyProgress < 80
        ? "bg-yellow-500"
        : "bg-green-500";

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-zinc-800 p-6">
        <h1 className="text-2xl font-bold">
          DayTrack<span className="text-blue-500">.</span>
        </h1>

        <nav className="mt-12 flex flex-col gap-4">
          <a href="#" className="rounded-lg bg-zinc-800 p-3">
            Dashboard
          </a>
          <a href="#" className="p-3 text-zinc-400 hover:text-white">
            Tasks
          </a>
          <a href="#" className="p-3 text-zinc-400 hover:text-white">
            Screen Time
          </a>
          <a href="#" className="p-3 text-zinc-400 hover:text-white">
            Goals
          </a>
          <a href="#" className="p-3 text-zinc-400 hover:text-white">
            Reports
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-10">
        <header className="mb-10">
          <p className="text-sm text-zinc-400">Monday, December 14</p>
          <h2 className="mt-2 text-3xl font-bold">Welcome back!</h2>
          <p className="mt-2 text-zinc-400">Lets make today productive.</p>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">Tasks completed</p>
            <h3 className="mt-3 text-3xl font-bold">
              {completedTasks} / {totalTasks}
            </h3>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">Pending tasks</p>
            <h3 className="mt-3 text-3xl font-bold">{pendingTasks}</h3>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">Screen time</p>
            <h3 className="mt-3 text-3xl font-bold">0h 0m</h3>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <p className="text-sm text-zinc-400">Daily Progress</p>
            <h3 className="mt-3 text-3xl font-bold">{dailyProgress}%</h3>

            <div className="mt-4 h-2 w-full rounded-full bg-zinc-700">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${progressColor}`}
                style={{ width: `${dailyProgress}%` }}
              ></div>
            </div>
          </div>
        </section>

        {/* Two-column Dashboard */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left side: Tasks and Goals */}
          <div className="space-y-6 lg:col-span-2">
            {/* Today's Tasks */}
            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-xl font-semibold">Todays Tasks</h3>

              <div className="mt-4 flex gap-3">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Enter a new task..."
                  className="flex-1 rounded-lg bg-zinc-800 p-3 text-white outline-none"
                />

                <button
                  onClick={addTask}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500"
                >
                  Add
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <TaskList
                  tasks={tasks}
                  onDelete={deleteTask}
                  onToggle={toggleTask}
                  onEdit={editTask}
                />
              </div>
            </section>

            {/* Goals */}
            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-xl font-semibold">Goals</h3>

              <div className="mt-4 flex gap-3">
                <input
                  type="text"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder="Enter a new goal..."
                  className="flex-1 rounded-lg bg-zinc-800 p-3 text-white outline-none"
                />

                <button
                  onClick={addGoal}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium hover:bg-blue-500"
                >
                  Add Goal
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <GoalList
                  goals={goals}
                  onDelete={deleteGoal}
                  onToggle={toggleGoal}
                />
              </div>
            </section>
          </div>

          {/* Right side: NoFap */}
          <div className="lg:col-span-1">
            <NoFapTracker />
          </div>
        </div>
      </main>
    </div>
  );
}
