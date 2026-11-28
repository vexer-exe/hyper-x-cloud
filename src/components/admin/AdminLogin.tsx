"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Authentication failed");
        setLoading(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while signing in");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 hx-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="liquid-glass-elevated w-full max-w-md p-7 sm:p-9 space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/25"
              style={{
                background: "rgba(var(--primary-rgb), 0.25)",
                boxShadow: "0 0 24px rgba(var(--glow-rgb), 0.45)",
              }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "var(--primary-color)" }} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white">Hyper X Cloud</h1>
              <p className="text-xs text-white/55">Admin Control Plane</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs text-white/60 hover:text-white flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Site
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hyperxcloud.io"
                className="w-full rounded-xl bg-black/50 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--primary-color)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl bg-black/50 border border-white/15 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--primary-color)]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-500/15 border border-red-400/35 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full hx-btn-primary py-3 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Sign In to Admin"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
