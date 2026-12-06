import type { Metadata } from "next";
import { GeometricMeanClient } from "@/components/GeometricMeanClient";

export const metadata: Metadata = {
  title: "Geometric Mean | SPK Smartphone (AHP & SAW)",
};

export default function GeometricMeanPage() {
  return <GeometricMeanClient />;
}
