import type { Metadata } from "next";
import { AlternativesClient } from "@/components/AlternativesClient";

export const metadata: Metadata = {
  title: "Data Alternatif | SPK Smartphone (AHP & SAW)",
};

export default function AlternatifPage() {
  return <AlternativesClient />;
}
