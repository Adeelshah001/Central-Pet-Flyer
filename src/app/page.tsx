"use client";

import { useEffect, useState } from "react";
import FlyerBuilder from "@/components/FlyerBuilder";
import LoginScreen from "@/components/LoginScreen";
import type { UiLang } from "@/lib/types";

export default function HomePage() {
  const [user, setUser] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [lang, setLang] = useState<UiLang>("en");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { user: string | null };
          setUser(data.user);
        }
      } finally {
        setChecking(false);
      }
    }
    checkSession();
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth", { method: "DELETE" });
    setUser(null);
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-bold text-lg">
        Loading Central Pet Flyer Maker...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        lang={lang}
        dark={dark}
        onToggleLang={() => setLang((l) => (l === "en" ? "ur" : "en"))}
        onToggleDark={() => setDark((d) => !d)}
        onSuccess={(loggedInUser) => setUser(loggedInUser)}
      />
    );
  }

  return (
    <FlyerBuilder
      username={user}
      lang={lang}
      dark={dark}
      onToggleLang={() => setLang((l) => (l === "en" ? "ur" : "en"))}
      onToggleDark={() => setDark((d) => !d)}
      onSignOut={handleSignOut}
    />
  );
}
