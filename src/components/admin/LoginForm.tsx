"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        try {
          await api("/api/auth/login", "POST", { email: fd.get("email"), password: fd.get("password") });
          router.replace(next?.startsWith("/admin") ? next : "/admin");
          router.refresh();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {error && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Email
        <input name="email" type="email" autoComplete="username" required className="h-12 rounded-xl border border-line bg-card px-3 font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Mot de passe
        <input name="password" type="password" autoComplete="current-password" required className="h-12 rounded-xl border border-line bg-card px-3 font-normal" />
      </label>
      <button disabled={busy} className="mt-2 h-12 rounded-xl bg-brand font-semibold text-white disabled:opacity-60">
        {busy ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
