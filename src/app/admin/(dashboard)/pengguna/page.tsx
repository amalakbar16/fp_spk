import type { Metadata } from "next";
import { UsersClient } from "@/components/UsersClient";

export const metadata: Metadata = {
  title: "Pengguna Admin | Dashboard Admin SPK",
};

export default function AdminUsersPage() {
  return <UsersClient />;
}
