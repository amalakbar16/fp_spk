import type { Metadata } from "next";
import { SawClient } from "@/components/SawClient";

export const metadata: Metadata = {
  title: "Perhitungan SAW | SPK Smartphone (AHP & SAW)",
};

export default function SawPage() {
  return <SawClient />;
}
