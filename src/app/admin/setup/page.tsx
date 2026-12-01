import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SetupForm } from "@/components/admin/SetupForm";
import { connectDB } from "@/lib/db";
import { User } from "@/models";

export const metadata: Metadata = { title: "Première mise en route" };

export default function SetupPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-brand p-5">
      <div className="w-full max-w-md rounded-3xl bg-bg p-7 shadow-2xl">
        <Suspense fallback={<p className="text-muted">Chargement…</p>}>
          <SetupContent />
        </Suspense>
      </div>
    </main>
  );
}

async function SetupContent() {
  await connection();
  await connectDB();
  const done = (await User.countDocuments()) > 0;
  if (done)
    return (
      <>
        <h1 className="font-display text-3xl font-bold">Déjà configuré ✅</h1>
        <p className="mb-6 mt-2 text-muted">Le compte gérant existe déjà.</p>
        <Link href="/admin/login" className="inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-white">Se connecter</Link>
      </>
    );
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Bienvenue 👋</h1>
      <p className="mb-6 mt-1 text-sm text-muted">Créez le compte gérant. Cette page ne sert qu&apos;une seule fois.</p>
      <SetupForm />
    </>
  );
}
