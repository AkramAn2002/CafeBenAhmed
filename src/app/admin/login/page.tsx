import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Connexion — Espace gérant" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-brand p-5">
      <div className="w-full max-w-sm rounded-3xl bg-bg p-7 shadow-2xl">
        <h1 className="font-display text-3xl font-bold">Espace gérant</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Connectez-vous pour gérer le menu.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
