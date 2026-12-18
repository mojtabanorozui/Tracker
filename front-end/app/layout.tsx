import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "./components/Sidebar";
import "./globals.css";
import { GoalsProvider } from "./lib/useGoals";
import { TasksProvider } from "./lib/useTasks";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DayTrack",
  description: "Track tasks, goals, screen time, and daily progress.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-950 text-white">
        <GoalsProvider>
          <TasksProvider>
            <div className="min-h-screen">
              <Sidebar />
              <div className="min-h-screen md:ml-64">{children}</div>
            </div>
          </TasksProvider>
        </GoalsProvider>
      </body>
    </html>
  );
}
