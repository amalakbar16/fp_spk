import type { Metadata } from "next";
import { ChangePasswordClient } from "@/components/ChangePasswordClient";

export const metadata: Metadata = {
  title: "Ubah Password | Dashboard Admin SPK",
};

export default function AdminAccountPasswordPage() {
  return <ChangePasswordClient />;
}
