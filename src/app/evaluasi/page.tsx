import type { Metadata } from "next";
import { EvaluationClient } from "@/components/EvaluationClient";

export const metadata: Metadata = {
  title: "Evaluasi & Sensitivitas | SPK Smartphone (AHP & SAW)",
};

export default function EvaluasiPage() {
  return <EvaluationClient />;
}
