"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Terminal, Lock, Mail, AlertTriangle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2">
          <div className="bg-primary border-2 border-foreground p-3 rounded-xl shadow-[3px_3px_0px_0px_rgba(26,26,29,1)]">
            <Terminal className="h-8 w-8 text-white stroke-[2.5]" />
          </div>
          <h1 className="text-3xl font-heading font-black tracking-tight mt-2">
            ICALUWU<span className="text-primary">.site</span>
          </h1>
          <p className="text-sm font-bold text-foreground/60">Admin Authentication Portal</p>
        </div>

        <div className="neo-card p-6 flex flex-col gap-4 bg-muted">
          {error && (
            <div className="bg-red-500/10 text-red-600 border-2 border-red-600 p-3 rounded-lg flex items-center gap-2 text-sm font-bold">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-xs font-bold uppercase tracking-wide">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/50" />
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neo-input w-full pl-10"
                  placeholder="rizdian31@gmail.com"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-xs font-bold uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/50" />
                <input
                  type="password"
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neo-input w-full pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="neo-btn-primary py-3 flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? "Authenticating..." : "Login to Dashboard"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
