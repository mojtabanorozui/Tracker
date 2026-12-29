import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { GoalsProvider } from "./lib/useGoals";
import { TasksProvider } from "./lib/useTasks";
import { XPProvider } from "./lib/useXP";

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
  description: "Your personal productivity and goal tracking system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <XPProvider>
          <GoalsProvider>
            <TasksProvider>{children}</TasksProvider>
          </GoalsProvider>
        </XPProvider>
      </body>
    </html>
  );
}
