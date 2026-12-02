"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client-api";

export function SetupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = "h-12 rounded-xl border border-line bg-card px-3 font-normal";

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        if (fd.get("password") !== fd.get("confirm")) return setError("Les mots de passe ne correspondent pas.");
        setBusy(true);
        setError("");
        try {
          await api("/api/setup", "POST", {
            name: fd.get("name"),
            email: fd.get("email"),
            password: fd.get("password"),
            demo: fd.get("demo") === "on",
          });
          router.replace("/admin");
          router.refresh();
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      {error && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <label className="flex flex-col gap-1 text-sm font-semibold">Votre prénom<input name="name" autoComplete="given-name" className={field} /></label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Mot de passe (8 caractères min.)<input name="password" type="password" autoComplete="new-password" minLength={8} required className={field} /></label>
      <label className="flex flex-col gap-1 text-sm font-semibold">Confirmer le mot de passe<input name="confirm" type="password" autoComplete="new-password" minLength={8} required className={field} /></label>
      <label className="mt-1 flex items-center gap-2 text-sm font-medium">
        <input name="demo" type="checkbox" defaultChecked className="h-5 w-5 accent-[var(--accent)]" />
        Charger le menu de démonstration (Délices Makroum)
      </label>
      <button disabled={busy} className="mt-2 h-12 rounded-xl bg-brand font-semibold text-white disabled:opacity-60">
        {busy ? "Création…" : "Créer le compte et commencer"}
      </button>
    </form>
  );
}
