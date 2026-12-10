import type { Metadata } from "next";
import { RespondentsClient } from "@/components/RespondentsClient";

export const metadata: Metadata = {
  title: "Responden | Dashboard Admin SPK",
};

export default function AdminRespondentsPage() {
  return <RespondentsClient />;
}
