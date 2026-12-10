import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { verifyAdminSession } from "@/lib/dal";

async function AuthenticatedAdminShell({ children }: { children: ReactNode }) {
  const user = await verifyAdminSession();
  return (
    <AppShell
      currentUser={{
        id: user.id,
        username: user.username,
        name: user.name,
      }}
    >
      {children}
    </AppShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Memeriksa sesi admin...
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
