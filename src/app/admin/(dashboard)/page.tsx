import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Dashboard Admin | SPK Smartphone (AHP & SAW)",
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
