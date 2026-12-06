import type { Metadata } from "next";
import { AhpClient } from "@/components/AhpClient";

export const metadata: Metadata = {
  title: "Perhitungan AHP | SPK Smartphone (AHP & SAW)",
};

export default function AhpPage() {
  return <AhpClient />;
}
