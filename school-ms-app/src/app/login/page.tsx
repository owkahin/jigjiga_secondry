"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("emma@student.edu");
  const [password, setPassword] = useState("student123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Login failed");
      return;
    }
    router.push("/home");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-edu-bg p-4 sm:p-6 lg:p-10">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-xl sm:max-w-lg lg:max-w-5xl lg:flex-row lg:shadow-2xl">
        <div className="edu-gradient-header flex flex-col justify-center px-8 py-12 text-white lg:min-h-[32rem] lg:w-1/2 lg:px-12 lg:py-16">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold lg:text-4xl">EduManage</h1>
          <p className="mt-3 max-w-sm text-sm text-blue-100 lg:text-base">
            Your complete education management platform — works on phone, tablet, and laptop.
          </p>
        </div>

        <div className="flex flex-1 flex-col justify-center px-6 py-8 sm:px-8 lg:px-12 lg:py-12">
          <h2 className="text-xl font-bold text-slate-900 lg:text-2xl">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Access your student or faculty portal</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-edu-navy focus:ring-2 focus:ring-edu-navy/20"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-edu-navy focus:ring-2 focus:ring-edu-navy/20"
                required
              />
            </div>
            {error && (
              <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-edu-navy py-3.5 text-sm font-semibold text-white hover:bg-edu-navy-dark disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Continue"}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-edu-blue-light p-4 text-xs text-slate-600 sm:text-sm">
            <p className="font-semibold text-edu-navy">Demo accounts</p>
            <p className="mt-2">emma@student.edu / student123</p>
            <p>teacher@school.edu / teacher123</p>
            <p>admin@school.edu / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
