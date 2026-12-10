import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginClient } from "@/components/AdminLoginClient";
import { getAdminSessionForRender } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Login Admin | SPK Smartphone (AHP & SAW)",
};

async function LoginGate() {
  const existing = await getAdminSessionForRender();
  if (existing) {
    redirect("/admin");
  }
  return <AdminLoginClient />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Memuat halaman login...
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
