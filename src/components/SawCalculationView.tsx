"use client";

import { AlertTriangle, ArrowRight, Trophy } from "lucide-react";
import Link from "next/link";
import { buildSawNormalizedTsv, buildSawRankingsTsv } from "@/lib/excel-tsv";
import {
  formatCriterionRawValue,
  formatDecimal,
  formatRupiah,
} from "@/lib/format";
import type { AhpResult, Alternative, SawResult } from "@/lib/types";
import { CopyTsvButton } from "./CopyTsvButton";

interface SawCalculationViewProps {
  respondentCode: string;
  respondentName: string;
  alternatives: Alternative[];
  ahp: AhpResult;
  saw: SawResult | null;
}

export function SawCalculationView({
  respondentCode,
  respondentName,
  alternatives,
  ahp,
  saw,
}: SawCalculationViewProps) {
  if (!ahp.isConsistent || !saw) {
    return (
      <section className="rounded-xl bg-rose-50 border border-rose-200 p-6 text-rose-900 space-y-2">
        <div className="flex items-center gap-2 font-bold text-base">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
          <span>Bobot Tidak Konsisten — SAW Tidak Dihitung</span>
        </div>
        <p className="text-sm">
          Responden {respondentCode} ({respondentName}) memiliki Consistency
          Ratio <strong>CR = {formatDecimal(ahp.cr, 4)} &gt; 0,1000</strong>.
          Sesuai ketentuan AHP, pemeringkatan SAW hanya dihitung apabila bobot
          kriteria telah konsisten (CR &le; 0,10).
        </p>
      </section>
    );
  }

  if (alternatives.length === 0) {
    return (
      <section className="rounded-xl bg-white border border-slate-200 p-8 text-center shadow-xs space-y-3">
        <p className="text-base font-bold text-slate-900">
          Belum Ada Data Alternatif Smartphone
        </p>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Tambahkan minimal satu alternatif smartphone terlebih dahulu agar
          tahapan normalisasi dan pemeringkatan SAW dapat dihitung.
        </p>
        <div>
          <Link
            href="/admin/alternatif"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <span>Kelola Data Alternatif</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }

  const altById = new Map(alternatives.map((a) => [a.id, a]));

  return (
    <div className="space-y-6">
      {/* Tahap 1: Matriks Keputusan (X) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tahap 1 — Matriks Keputusan (X)
          </h2>
          <p className="text-xs text-slate-500">
            Bobot prioritas AHP milik {respondentCode} ({respondentName})
            beserta nilai asli tiap alternatif dan acuan Minimum (Cost) /
            Maksimum (Benefit).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Kode
                </th>
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Alternatif
                </th>
                {saw.criteriaStats.map((stat) => (
                  <th
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-semibold text-slate-700 whitespace-nowrap"
                  >
                    {stat.code} · {stat.name} (
                    {stat.attributeType === "cost" ? "Cost" : "Benefit"})
                  </th>
                ))}
              </tr>
              <tr className="bg-indigo-50/70 font-semibold text-indigo-900">
                <th className="border border-slate-200 p-2 text-left" colSpan={2}>
                  Bobot Prioritas AHP (W)
                </th>
                {saw.criteriaStats.map((stat) => (
                  <th
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-mono whitespace-nowrap"
                  >
                    {formatDecimal(stat.weight, 4)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {saw.rows.map((row) => (
                <tr key={row.alternativeId} className="hover:bg-slate-50">
                  <td className="border border-slate-200 p-2 font-mono font-semibold text-slate-700">
                    {row.code}
                  </td>
                  <td className="border border-slate-200 p-2 font-medium text-slate-900 whitespace-nowrap">
                    {row.name}
                  </td>
                  {row.rawValues.map((val, j) => (
                    <td
                      key={saw.criteriaStats[j].criterionId}
                      className="border border-slate-200 p-2 text-right font-mono text-slate-700 whitespace-nowrap"
                    >
                      {formatCriterionRawValue(saw.criteriaStats[j].code, val)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="bg-amber-50/70 font-semibold text-amber-900">
                <td className="border border-slate-200 p-2" colSpan={2}>
                  Nilai Minimum (Acuan Cost)
                </td>
                {saw.criteriaStats.map((stat) => (
                  <td
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-mono whitespace-nowrap"
                  >
                    {formatCriterionRawValue(stat.code, stat.minValue)}
                  </td>
                ))}
              </tr>
              <tr className="bg-emerald-50/70 font-semibold text-emerald-900">
                <td className="border border-slate-200 p-2" colSpan={2}>
                  Nilai Maksimum (Acuan Benefit)
                </td>
                {saw.criteriaStats.map((stat) => (
                  <td
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-mono whitespace-nowrap"
                  >
                    {formatCriterionRawValue(stat.code, stat.maxValue)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Tahap 2: Matriks Ternormalisasi (R) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tahap 2 — Matriks Ternormalisasi (R)
            </h2>
            <p className="text-xs text-slate-500">
              Kriteria <b>Cost</b> dihitung dengan{" "}
              <code className="bg-slate-100 px-1 rounded">min(Xj) / Xij</code>
              ; Kriteria <b>Benefit</b> dihitung dengan{" "}
              <code className="bg-slate-100 px-1 rounded">Xij / max(Xj)</code>.
            </p>
          </div>
          <CopyTsvButton
            label="Salin Normalisasi ke Excel"
            getText={() => buildSawNormalizedTsv(saw)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Kode
                </th>
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Alternatif
                </th>
                {saw.criteriaStats.map((stat) => (
                  <th
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-semibold text-slate-700"
                  >
                    {stat.code} ({stat.attributeType === "cost" ? "Min/X" : "X/Max"})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {saw.rows.map((row) => (
                <tr key={row.alternativeId} className="hover:bg-slate-50">
                  <td className="border border-slate-200 p-2 font-mono font-semibold text-slate-700">
                    {row.code}
                  </td>
                  <td className="border border-slate-200 p-2 font-medium text-slate-900 whitespace-nowrap">
                    {row.name}
                  </td>
                  {row.normalizedValues.map((val, j) => (
                    <td
                      key={saw.criteriaStats[j].criterionId}
                      className="border border-slate-200 p-2 text-right font-mono text-slate-700"
                    >
                      {formatDecimal(val, 4)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tahap 3: Matriks Terbobot (W * R) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tahap 3 — Matriks Terbobot (W &times; R) &amp; Nilai Preferensi (Vi)
          </h2>
          <p className="text-xs text-slate-500">
            Setiap nilai ternormalisasi dikalikan bobot AHP responden (
            <code className="bg-slate-100 px-1 rounded">wj &times; rij</code>),
            lalu dijumlahkan menjadi Nilai Preferensi{" "}
            <code className="bg-slate-100 px-1 rounded">Vi</code>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Kode
                </th>
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Alternatif
                </th>
                {saw.criteriaStats.map((stat) => (
                  <th
                    key={stat.criterionId}
                    className="border border-slate-200 p-2 text-right font-semibold text-slate-700"
                  >
                    {stat.code} (w={formatDecimal(stat.weight, 4)})
                  </th>
                ))}
                <th className="border border-slate-200 p-2 text-right font-bold text-indigo-800 bg-indigo-50">
                  Total Vi
                </th>
              </tr>
            </thead>
            <tbody>
              {saw.rows.map((row) => (
                <tr key={row.alternativeId} className="hover:bg-slate-50">
                  <td className="border border-slate-200 p-2 font-mono font-semibold text-slate-700">
                    {row.code}
                  </td>
                  <td className="border border-slate-200 p-2 font-medium text-slate-900 whitespace-nowrap">
                    {row.name}
                  </td>
                  {row.weightedValues.map((val, j) => (
                    <td
                      key={saw.criteriaStats[j].criterionId}
                      className="border border-slate-200 p-2 text-right font-mono text-slate-700"
                    >
                      {formatDecimal(val, 4)}
                    </td>
                  ))}
                  <td className="border border-slate-200 p-2 text-right font-mono font-bold text-indigo-700 bg-indigo-50/40">
                    {formatDecimal(row.vi, 6)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tahap 4: Hasil Pemeringkatan Akhir */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tahap 4 — Hasil Pemeringkatan Akhir SAW
            </h2>
            <p className="text-xs text-slate-500">
              Diurutkan dari nilai preferensi Vi tertinggi hingga terendah
              khusus untuk {respondentCode} ({respondentName}).
            </p>
          </div>
          <CopyTsvButton
            label="Salin Ranking ke Excel"
            getText={() => buildSawRankingsTsv(saw)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold text-slate-700 uppercase">
                <th className="border border-slate-200 p-2.5 text-center">
                  Peringkat
                </th>
                <th className="border border-slate-200 p-2.5 text-left">Kode</th>
                <th className="border border-slate-200 p-2.5 text-left">
                  Smartphone
                </th>
                <th className="border border-slate-200 p-2.5 text-right">
                  Harga
                </th>
                <th className="border border-slate-200 p-2.5 text-right">
                  Prosesor
                </th>
                <th className="border border-slate-200 p-2.5 text-right">
                  RAM / Storage
                </th>
                <th className="border border-slate-200 p-2.5 text-right">
                  Baterai
                </th>
                <th className="border border-slate-200 p-2.5 text-right">
                  Kamera
                </th>
                <th className="border border-slate-200 p-2.5 text-right bg-indigo-50 text-indigo-800">
                  Nilai Preferensi (Vi)
                </th>
              </tr>
            </thead>
            <tbody>
              {saw.rankings.map((row) => {
                const alt = altById.get(row.alternativeId);
                return (
                  <tr
                    key={row.alternativeId}
                    className={
                      row.rank === 1 ? "bg-amber-50/50" : "hover:bg-slate-50"
                    }
                  >
                    <td className="border border-slate-200 p-2.5 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          row.rank === 1
                            ? "bg-amber-100 text-amber-800"
                            : row.rank <= 3
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {row.rank === 1 && <Trophy className="h-3 w-3" />}#
                        {row.rank}
                      </span>
                    </td>
                    <td className="border border-slate-200 p-2.5 font-mono text-xs font-semibold text-slate-700">
                      {row.code}
                    </td>
                    <td className="border border-slate-200 p-2.5 font-medium text-slate-900">
                      {row.name}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right text-xs whitespace-nowrap">
                      {alt ? formatRupiah(alt.price) : "-"}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right text-xs font-mono">
                      {alt ? alt.processorScore.toLocaleString("id-ID") : "-"}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right text-xs whitespace-nowrap">
                      {alt ? `${alt.ramGb} / ${alt.storageGb} GB` : "-"}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right text-xs whitespace-nowrap">
                      {alt ? `${alt.batteryMah.toLocaleString("id-ID")} mAh` : "-"}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right text-xs font-mono">
                      {alt ? formatDecimal(alt.cameraScore, 2) : "-"}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-right font-mono font-bold text-indigo-700 bg-indigo-50/30">
                      {formatDecimal(row.vi, 6)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
