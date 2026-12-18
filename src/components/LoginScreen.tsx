"use client";

import { useState } from "react";
import { Lock, Moon, Sun, Languages } from "lucide-react";
import { t } from "@/lib/i18n";
import type { UiLang } from "@/lib/types";

interface LoginScreenProps {
  lang: UiLang;
  dark: boolean;
  onToggleLang: () => void;
  onToggleDark: () => void;
  onSuccess: (username: string) => void;
}

export default function LoginScreen({
  lang,
  dark,
  onToggleLang,
  onToggleDark,
  onSuccess,
}: LoginScreenProps) {
  const copy = t(lang);
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, pin }),
      });
      const data = (await res.json()) as { user?: string; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || copy.invalidLogin);
        return;
      }
      onSuccess(data.user);
    } catch {
      setError(copy.invalidLogin);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`min-h-screen flex flex-col items-center justify-center p-4 ${
        dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="w-full max-w-md mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleLang}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-base border transition cursor-pointer ${
            dark
              ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
              : "bg-white border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Languages className="w-5 h-5 text-[#1565C0]" />
          {lang === "en" ? "اردو" : "English"}
        </button>
        <button
          type="button"
          onClick={onToggleDark}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-base border transition cursor-pointer ${
            dark
              ? "bg-slate-800 border-slate-700 hover:bg-slate-700"
              : "bg-white border-slate-300 hover:bg-slate-50"
          }`}
        >
          {dark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          {dark ? copy.lightMode : copy.darkMode}
        </button>
      </div>

      <div
        className={`w-full max-w-md rounded-2xl shadow-xl border p-6 sm:p-8 ${
          dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/assets/logos/official-parrot-logo.png"
            alt="Central Pet Inc."
            className="h-20 w-auto object-contain mb-3 rounded-lg bg-white p-1"
          />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1565C0] dark:text-sky-400">
            {copy.appTitle}
          </h1>
          <p className={`mt-1 text-base ${dark ? "text-slate-300" : "text-slate-600"}`}>
            {copy.appSubtitle}
          </p>
          <p className={`mt-0.5 text-xs font-semibold ${dark ? "text-slate-400" : "text-slate-500"}`}>
            Made by Adeel
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-bold mb-1.5">{copy.username}</label>
            <input
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className={`w-full px-4 py-3.5 rounded-xl text-lg border-2 focus:outline-none focus:border-[#1565C0] ${
                dark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div>
            <label className="block text-base font-bold mb-1.5">{copy.pin}</label>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              required
              maxLength={8}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className={`w-full px-4 py-3.5 rounded-xl text-xl tracking-[0.35em] border-2 focus:outline-none focus:border-[#1565C0] ${
                dark
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-600/15 border border-red-500 text-red-600 dark:text-red-300 font-semibold text-base">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-[#1565C0] hover:bg-[#0D47A1] text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60 cursor-pointer"
          >
            <Lock className="w-5 h-5" />
            {loading ? copy.signingIn : copy.signInBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
