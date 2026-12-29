"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Send password recovery email
  async function handleForgotPassword() {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "http://localhost:3001/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not send recovery email");
      }

      setSuccess("Password recovery email sent! Check your Gmail.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // Handle login and signup
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const endpoint = isLogin
        ? "http://localhost:3001/auth/login"
        : "http://localhost:3001/auth/signup";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (isLogin) {
        // Make sure the backend returned a session
        if (!data.session) {
          throw new Error("No session returned from the server.");
        }

        // Save the Supabase session in the browser
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        if (sessionError) {
          throw new Error(sessionError.message);
        }

        setSuccess("Login successful!");

        // Redirect to the dashboard
        router.replace("/");
        router.refresh();
      } else {
        setSuccess("Account created! Check your Gmail for confirmation.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#10091e] flex items-center justify-center px-4 py-10">
      {/* Background image */}
      <div
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-30 blur-[5px]"
        style={{
          backgroundImage: "url('/giga-chad.png')",
          backgroundPosition: "center 30%",
        }}
      />

      {/* Purple overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#190b35]/85 via-[#32105d]/65 to-[#10091e]/95" />

      {/* Purple glow */}
      <div className="absolute w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[140px] -top-40 -right-40" />

      <div className="absolute w-[400px] h-[400px] bg-purple-700/20 rounded-full blur-[130px] -bottom-40 -left-40" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-600 shadow-lg shadow-violet-600/30 mb-4">
            <span className="text-2xl font-black text-white">D</span>
          </div>

          <h1 className="text-3xl font-bold text-white tracking-tight">
            DayTrack
          </h1>

          <p className="text-violet-200/60 mt-2 text-sm">
            Take control of your day.
          </p>
        </div>

        {/* Form */}
        <div className="rounded-3xl border border-white/10 bg-[#170d28]/75 backdrop-blur-2xl shadow-2xl shadow-black/40 p-7 sm:p-9">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/25 mb-8">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
                setSuccess("");
              }}
              className={`py-3 rounded-lg text-sm font-semibold transition-all ${
                isLogin
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
                setSuccess("");
              }}
              className={`py-3 rounded-lg text-sm font-semibold transition-all ${
                !isLogin
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-white">
              {isLogin ? "Welcome back." : "Create your account."}
            </h2>

            <p className="text-sm text-white/45 mt-2">
              {isLogin
                ? "Your next productive day starts here."
                : "Start building better habits today."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm text-white/70 mb-2"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder:text-white/25 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm text-white/70 mb-2"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-white placeholder:text-white/25 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            {/* Forgot Password */}
            {isLogin && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-xs text-violet-300 hover:text-violet-200 transition disabled:opacity-50"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Error message */}
            {error && <p className="text-sm text-red-400">{error}</p>}

            {/* Success message */}
            {success && <p className="text-sm text-green-400">{success}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-4 text-white font-semibold shadow-lg shadow-violet-600/25 transition hover:brightness-110 hover:shadow-violet-600/40 active:scale-[0.98] disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          {/* Switch Login / Signup */}
          <p className="text-center text-sm text-white/40 mt-7">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
                setSuccess("");
              }}
              className="text-violet-300 font-semibold hover:text-white transition"
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-white/30 mt-7">
          © 2026 DayTrack. Stay consistent.
        </p>
      </div>
    </main>
  );
}
