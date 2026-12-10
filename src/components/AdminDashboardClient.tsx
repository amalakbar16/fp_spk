"use client";

import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ListChecks,
  Smartphone,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useId, useMemo } from "react";
import { formatDecimal, formatPercent } from "@/lib/format";
import type { RespondentSummary } from "@/lib/types";
import { useSpkData } from "./SpkDataProvider";

interface WinnerGroup {
  alternativeId: number;
  code: string;
  name: string;
  count: number;
  percentage: number;
  avgVi: number;
  voters: Array<{
    respondentId: number;
    code: string;
    name: string;
    vi: number;
  }>;
}

export function AdminDashboardClient() {
  const { data, loading, error } = useSpkData();
  const comparisonHeadingId = useId();

  const summaryById = useMemo(() => {
    const map = new Map<number, RespondentSummary>();
    if (!data) return map;
    for (const s of data.summaries) {
      map.set(s.respondentId, s);
    }
    return map;
  }, [data]);

  const orderedRespondents = useMemo(() => {
    if (!data) return [];
    return [...data.respondents].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt)
    );
  }, [data]);

  const winnerGroups = useMemo<WinnerGroup[]>(() => {
    if (!data) return [];
    const consistentWithTop = data.summaries.filter(
      (s) => s.isConsistent && s.topRecommendation !== null
    );
    const total = consistentWithTop.length;
    if (total === 0) return [];

    const grouped = new Map<
      number,
      {
        alternativeId: number;
        code: string;
        name: string;
        viSum: number;
        voters: WinnerGroup["voters"];
      }
    >();

    for (const s of consistentWithTop) {
      const top = s.topRecommendation;
      if (!top) continue;
      const existing = grouped.get(top.alternativeId);
      if (existing) {
        existing.viSum += top.vi;
        existing.voters.push({
          respondentId: s.respondentId,
          code: s.code,
          name: s.name,
          vi: top.vi,
        });
      } else {
        grouped.set(top.alternativeId, {
          alternativeId: top.alternativeId,
          code: top.code,
          name: top.name,
          viSum: top.vi,
          voters: [
            {
              respondentId: s.respondentId,
              code: s.code,
              name: s.name,
              vi: top.vi,
            },
          ],
        });
      }
    }

    return Array.from(grouped.values())
      .map((item) => ({
        alternativeId: item.alternativeId,
        code: item.code,
        name: item.name,
        count: item.voters.length,
        percentage: (item.voters.length / total) * 100,
        avgVi: item.viSum / item.voters.length,
        voters: item.voters,
      }))
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return b.avgVi - a.avgVi;
      });
  }, [data]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-5 text-rose-900">
        <p className="font-semibold">Gagal Terhubung ke Server / Database</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  const { criteria, alternatives, summaries } = data;
  const consistentCount = summaries.filter((s) => s.isConsistent).length;
  const costCount = criteria.filter((c) => c.attributeType === "cost").length;
  const benefitCount = criteria.length - costCount;

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Dashboard Admin SPK Smartphone
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Setiap responden memiliki pembobotan <strong>AHP</strong> (CR &le;
            0,10) dan pemeringkatan <strong>SAW</strong> masing-masing sesuai
            preferensi individu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/admin/alternatif"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Smartphone className="h-4 w-4 text-slate-600" />
            <span>Alternatif</span>
          </Link>
          <Link
            href="/admin/responden"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Users className="h-4 w-4" />
            <span>Kelola Responden</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>DATA KRITERIA</span>
            <ListChecks className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {criteria.length} Kriteria
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {costCount} Cost · {benefitCount} Benefit
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>DATA ALTERNATIF</span>
            <Smartphone className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {alternatives.length} Smartphone
          </p>
          <p className="mt-1 text-xs text-slate-600">
            <Link
              href="/admin/alternatif"
              className="font-medium text-indigo-600 hover:underline"
            >
              Lihat semua alternatif →
            </Link>
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>TOTAL RESPONDEN</span>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summaries.length} Responden
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Perhitungan AHP &amp; SAW terpisah
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>STATUS KONSISTENSI</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {consistentCount} / {summaries.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Seluruh data tersimpan lulus CR &le; 0,10
          </p>
        </div>
      </section>

      {/* Ringkasan Distribusi Rekomendasi #1 Lintas Responden */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 inline-flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-indigo-600" />
              <span>Distribusi Rekomendasi #1 (SAW) Antar-Responden</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan frekuensi alternatif yang menempati peringkat #1 pada
              masing-masing responden konsisten (tanpa menggabungkan bobot).
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600 shrink-0">
            {consistentCount} responden dihitung
          </span>
        </div>

        {winnerGroups.length > 0 ? (
          <div className="space-y-3">
            {winnerGroups.map((group, idx) => (
              <div
                key={group.alternativeId}
                className="rounded-lg border border-slate-200 p-3.5 space-y-2 bg-slate-50/50"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold shrink-0 ${
                        idx === 0
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      <Trophy className="h-3 w-3" />
                      <span>Posisi #{idx + 1}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      {group.code}
                    </span>
                    <span className="font-semibold text-sm text-slate-900 truncate">
                      {group.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="font-semibold text-slate-800">
                      {group.count} dari {consistentCount} responden (
                      {group.percentage.toFixed(0)}%)
                    </span>
                    <span className="font-mono text-indigo-700 font-semibold">
                      Vi rata-rata = {formatDecimal(group.avgVi, 4)}
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${Math.max(4, Math.min(100, group.percentage))}%`,
                    }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-500 font-medium">Pemilih:</span>
                  {group.voters.map((v) => (
                    <Link
                      key={v.respondentId}
                      href={`/admin/responden/${v.respondentId}?tab=saw`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <span className="font-mono font-semibold">{v.code}</span>
                      <span>· {v.name}</span>
                      <span className="font-mono text-slate-400">
                        ({formatDecimal(v.vi, 4)})
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-4 text-center">
            Belum ada responden konsisten yang memiliki rekomendasi SAW.
          </p>
        )}
      </section>

      {/* Tabel Perbandingan Bobot Kriteria & Hasil SAW Antar-Responden */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id={comparisonHeadingId}
              className="text-base font-bold text-slate-900"
            >
              Perbandingan Bobot AHP &amp; Peringkat #1 Antar-Responden
            </h2>
            <p className="text-xs text-slate-500">
              Nilai bercetak tebal biru menandakan kriteria prioritas tertinggi
              masing-masing responden. Klik Detail untuk menelusuri matriks
              lengkap.
            </p>
          </div>
          <Link
            href="/admin/responden"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            Semua Responden →
          </Link>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby={comparisonHeadingId}
          className="overflow-auto max-h-[460px] max-w-full rounded-lg border border-slate-200"
        >
          <table className="w-full text-xs sm:text-sm border-separate border-spacing-0">
            <caption className="sr-only">
              Perbandingan bobot kriteria AHP, rasio konsistensi, dan
              rekomendasi utama SAW antar responden
            </caption>
            <thead className="sticky top-0 z-20 bg-slate-50">
              <tr className="text-left text-xs font-semibold text-slate-600 uppercase">
                <th
                  scope="col"
                  className="sticky left-0 z-30 bg-slate-50 border-b border-r border-slate-200 py-2.5 px-3 whitespace-nowrap"
                >
                  Responden
                </th>
                <th
                  scope="col"
                  className="border-b border-slate-200 py-2.5 px-3 text-right whitespace-nowrap"
                >
                  CR
                </th>
                {criteria.map((c) => (
                  <th
                    key={c.id}
                    scope="col"
                    title={c.name}
                    className="border-b border-slate-200 py-2.5 px-2.5 text-right whitespace-nowrap"
                  >
                    {c.code}
                  </th>
                ))}
                <th
                  scope="col"
                  className="border-b border-slate-200 py-2.5 px-3 whitespace-nowrap"
                >
                  Rekomendasi #1 (SAW)
                </th>
                <th
                  scope="col"
                  className="border-b border-slate-200 py-2.5 px-3 text-right whitespace-nowrap"
                >
                  Nilai Vi
                </th>
                <th
                  scope="col"
                  className="border-b border-slate-200 py-2.5 px-3 text-right whitespace-nowrap"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {orderedRespondents.map((resp) => {
                const summary = summaryById.get(resp.id);
                const top = summary?.topRecommendation ?? null;
                let maxWeightIdx = -1;
                let maxWeightVal = -1;
                resp.ahp.weights.forEach((w, idx) => {
                  if (w > maxWeightVal) {
                    maxWeightVal = w;
                    maxWeightIdx = idx;
                  }
                });

                return (
                  <tr key={resp.id} className="group hover:bg-slate-50">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 border-b border-r border-slate-100 py-2.5 px-3 text-left font-normal whitespace-nowrap"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-700">
                          {resp.code}
                        </span>
                        <span className="font-medium text-slate-900">
                          {resp.name}
                        </span>
                        <span
                          className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                            resp.source === "public"
                              ? "bg-sky-50 text-sky-800 border-sky-200"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {resp.source === "public" ? "Publik" : "Admin"}
                        </span>
                      </div>
                    </th>
                    <td
                      className={`border-b border-slate-100 py-2.5 px-3 text-right font-mono text-xs font-semibold whitespace-nowrap ${
                        resp.ahp.isConsistent
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {formatDecimal(resp.ahp.cr, 4)}
                    </td>
                    {criteria.map((c, cIdx) => {
                      const w = resp.ahp.weights[cIdx] ?? 0;
                      const isHighest = cIdx === maxWeightIdx;
                      return (
                        <td
                          key={c.id}
                          title={`${c.name}: ${formatDecimal(w, 4)}`}
                          className={`border-b border-slate-100 py-2.5 px-2.5 text-right font-mono text-xs whitespace-nowrap ${
                            isHighest
                              ? "font-bold text-indigo-700 bg-indigo-50/70"
                              : "text-slate-600"
                          }`}
                        >
                          {formatPercent(w, 1)}
                        </td>
                      );
                    })}
                    <td className="border-b border-slate-100 py-2.5 px-3 whitespace-nowrap">
                      {top ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                          <Trophy className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          <span>
                            {top.code} · {top.name}
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="border-b border-slate-100 py-2.5 px-3 text-right font-mono font-semibold text-indigo-700 whitespace-nowrap">
                      {top ? formatDecimal(top.vi, 4) : "-"}
                    </td>
                    <td className="border-b border-slate-100 py-2.5 px-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/responden/${resp.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                      >
                        <span>Detail</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {orderedRespondents.length === 0 && (
                <tr>
                  <td
                    colSpan={criteria.length + 5}
                    className="py-8 text-center text-sm text-slate-500"
                  >
                    Belum ada responden tersimpan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
