import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RespondentDetailClient } from "@/components/RespondentDetailClient";

export const metadata: Metadata = {
  title: "Detail Responden (AHP & SAW) | Dashboard Admin SPK",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

async function RespondentDetailResolver({ params }: PageProps) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }
  return <RespondentDetailClient respondentId={numericId} />;
}

export default function AdminRespondentDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
          <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
        </div>
      }
    >
      <RespondentDetailResolver params={params} />
    </Suspense>
  );
}
