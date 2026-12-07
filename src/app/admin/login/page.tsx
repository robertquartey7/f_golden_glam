"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Invalid email or password");
        return;
      }
      router.push(from);
      router.refresh();
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-margin-mobile">
      <div className="w-full max-w-sm flex flex-col items-center gap-6">
        <Logo className="h-16 w-16" />
        <div className="text-center">
          <h1 className="text-style-headline-sm text-on-surface">Studio Admin</h1>
          <p className="text-style-body-sm text-on-surface-variant mt-1">
            Sign in to manage bookings, services, and availability.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="w-full bg-surface-container rounded-xl p-5 flex flex-col gap-3.5 shadow-lg">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-style-label-sm text-on-surface-variant uppercase">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-style-label-sm text-on-surface-variant uppercase">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-container-low text-on-surface text-style-body-md px-3 py-3 rounded-lg focus:outline-none focus:bg-surface-container-highest transition-colors"
            />
          </div>
          {error && <p className="text-style-body-sm text-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-label-md uppercase rounded-full shadow-lg font-semibold disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
