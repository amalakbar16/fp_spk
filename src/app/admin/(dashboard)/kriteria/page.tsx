import type { Metadata } from "next";
import { CriteriaClient } from "@/components/CriteriaClient";

export const metadata: Metadata = {
  title: "Data Kriteria | Dashboard Admin SPK",
};

export default function AdminCriteriaPage() {
  return <CriteriaClient />;
}
