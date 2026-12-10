import type { Metadata } from "next";
import { AlternativesClient } from "@/components/AlternativesClient";

export const metadata: Metadata = {
  title: "Data Alternatif | Dashboard Admin SPK",
};

export default function AdminAlternativesPage() {
  return <AlternativesClient />;
}
