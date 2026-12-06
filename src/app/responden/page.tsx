import type { Metadata } from "next";
import { RespondentsClient } from "@/components/RespondentsClient";

export const metadata: Metadata = {
  title: "Responden | SPK Smartphone (AHP & SAW)",
};

export default function RespondenPage() {
  return <RespondentsClient />;
}
