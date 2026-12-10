"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  buildAhpWeightsTsv,
  buildPairwiseMatrixTsv,
} from "@/lib/excel-tsv";
import { formatDecimal, formatPercent } from "@/lib/format";
import type { AhpResult, Criterion } from "@/lib/types";
import { CopyTsvButton } from "./CopyTsvButton";

interface AhpCalculationViewProps {
  criteria: Criterion[];
  ahp: AhpResult;
  sectionOffset?: number;
}

export function AhpCalculationView({
  criteria,
  ahp,
  sectionOffset = 1,
}: AhpCalculationViewProps) {
  return (
    <>
      {/* 1. Matriks Perbandingan Berpasangan */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {sectionOffset}. Matriks Perbandingan Berpasangan Kriteria
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Matriks perbandingan berpasangan (pairwise comparison) 6&times;6
              milik responden beserta jumlah setiap kolom.
            </p>
          </div>
          <CopyTsvButton
            label="Salin Matriks ke Excel"
            getText={() => buildPairwiseMatrixTsv(criteria, ahp)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Kriteria
                </th>
                {criteria.map((c) => (
                  <th
                    key={c.id}
                    className="border border-slate-200 p-2 text-center font-semibold text-slate-700 min-w-[100px]"
                  >
                    {c.code} · {c.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {criteria.map((rowCrit, i) => (
                <tr key={rowCrit.id}>
                  <th className="border border-slate-200 bg-slate-50 p-2 text-left font-semibold text-slate-800 whitespace-nowrap">
                    {rowCrit.code} · {rowCrit.name}
                  </th>
                  {criteria.map((colCrit, j) => {
                    const val = ahp.pairwiseMatrix[i][j];
                    if (i === j) {
                      return (
                        <td
                          key={colCrit.id}
                          className="border border-slate-200 bg-indigo-50/50 p-2 text-center font-mono font-bold text-indigo-800"
                        >
                          1
                        </td>
                      );
                    }
                    return (
                      <td
                        key={colCrit.id}
                        className={`border border-slate-200 p-2 text-center font-mono ${
                          i < j
                            ? "bg-white text-slate-800"
                            : "bg-slate-50 text-slate-600"
                        }`}
                        title={
                          i < j
                            ? `${rowCrit.code} vs ${colCrit.code}`
                            : `Resiprokal (1 / ${formatDecimal(
                                ahp.pairwiseMatrix[j][i],
                                4
                              )})`
                        }
                      >
                        {formatDecimal(val, 4)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="bg-slate-100 font-semibold text-slate-900">
                <td className="border border-slate-200 p-2">TOTAL KOLOM</td>
                {ahp.columnSums.map((sum, j) => (
                  <td
                    key={criteria[j].id}
                    className="border border-slate-200 p-2 text-center font-mono"
                  >
                    {formatDecimal(sum, 4)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Matriks Normalisasi & Bobot Prioritas */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {sectionOffset + 1}. Matriks Normalisasi &amp; Bobot Prioritas
              Kriteria
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Setiap sel matriks dibagi jumlah kolomnya (
              <code className="bg-slate-100 px-1 rounded font-mono">
                a_ij / total kolom
              </code>
              ), lalu dirata-ratakan per baris menjadi Bobot Prioritas (w).
            </p>
          </div>
          <CopyTsvButton
            label="Salin Bobot ke Excel"
            getText={() => buildAhpWeightsTsv(criteria, ahp)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                  Kriteria
                </th>
                {criteria.map((c) => (
                  <th
                    key={c.id}
                    className="border border-slate-200 p-2 text-center font-semibold text-slate-700"
                  >
                    {c.code}
                  </th>
                ))}
                <th className="border border-slate-200 p-2 text-center font-semibold text-indigo-800 bg-indigo-50">
                  Bobot Prioritas (w)
                </th>
                <th className="border border-slate-200 p-2 text-center font-semibold text-indigo-800 bg-indigo-50">
                  Persentase
                </th>
              </tr>
            </thead>
            <tbody>
              {criteria.map((rowCrit, i) => (
                <tr key={rowCrit.id}>
                  <td className="border border-slate-200 bg-slate-50 p-2 font-semibold text-slate-800 whitespace-nowrap">
                    {rowCrit.code} · {rowCrit.name}
                  </td>
                  {ahp.normalizedMatrix[i].map((val, j) => (
                    <td
                      key={criteria[j].id}
                      className="border border-slate-200 p-2 text-center font-mono text-slate-700"
                    >
                      {formatDecimal(val, 4)}
                    </td>
                  ))}
                  <td className="border border-slate-200 p-2 text-center font-mono font-bold text-indigo-700 bg-indigo-50/40">
                    {formatDecimal(ahp.weights[i], 6)}
                  </td>
                  <td className="border border-slate-200 p-2 text-center font-mono font-semibold text-slate-800 bg-indigo-50/40">
                    {formatPercent(ahp.weights[i])}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold text-slate-900">
                <td className="border border-slate-200 p-2">TOTAL</td>
                {criteria.map((c, j) => (
                  <td
                    key={c.id}
                    className="border border-slate-200 p-2 text-center font-mono"
                  >
                    {formatDecimal(
                      ahp.normalizedMatrix.reduce(
                        (acc, row) => acc + (row[j] ?? 0),
                        0
                      ),
                      4
                    )}
                  </td>
                ))}
                <td className="border border-slate-200 p-2 text-center font-mono text-indigo-800 bg-indigo-50">
                  {formatDecimal(
                    ahp.weights.reduce((acc, w) => acc + w, 0),
                    6
                  )}
                </td>
                <td className="border border-slate-200 p-2 text-center font-mono text-indigo-800 bg-indigo-50">
                  {formatPercent(ahp.weights.reduce((acc, w) => acc + w, 0))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Uji Konsistensi AHP */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {sectionOffset + 2}. Uji Konsistensi Penilaian (Consistency Ratio)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perkalian matriks berpasangan dengan bobot prioritas (A &times; w),
              Consistency Vector, &lambda;maks, CI, dan CR (&le; 0,10).
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border shrink-0 self-start sm:self-center ${
              ahp.isConsistent
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {ahp.isConsistent ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span>
              {ahp.isConsistent
                ? "KONSISTEN (CR ≤ 0,10)"
                : "TIDAK KONSISTEN (CR > 0,10)"}
            </span>
          </span>
        </div>

        {/* 3a. Tabel Perkalian Matriks (A x w) -> Weighted Sum Vector */}
        <div className="space-y-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              3a. Hitung Weighted Sum Vector (A &times; w)
            </h3>
            <p className="text-[11px] text-slate-500">
              Setiap sel matriks perbandingan dikalikan bobot prioritas
              kolomnya (a<sub>ij</sub> &times; w<sub>j</sub>), lalu dijumlahkan
              per baris menjadi Weighted Sum.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-slate-200 border-collapse">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                    Kriteria
                  </th>
                  {criteria.map((c, j) => (
                    <th
                      key={c.id}
                      className="border border-slate-200 p-2 text-right font-semibold text-slate-700 whitespace-nowrap"
                    >
                      <div>{c.code}</div>
                      <div className="text-[10px] font-mono font-normal text-slate-500">
                        w={formatDecimal(ahp.weights[j], 6)}
                      </div>
                    </th>
                  ))}
                  <th className="border border-slate-200 p-2 text-right font-bold text-indigo-800 bg-indigo-50 whitespace-nowrap">
                    Weighted Sum (&Sigma;)
                  </th>
                </tr>
              </thead>
              <tbody>
                {criteria.map((rowCrit, i) => (
                  <tr key={rowCrit.id} className="hover:bg-slate-50">
                    <td className="border border-slate-200 bg-slate-50 p-2 font-semibold text-slate-800 whitespace-nowrap">
                      {rowCrit.code} · {rowCrit.name}
                    </td>
                    {ahp.weightedProductMatrix[i].map((val, j) => (
                      <td
                        key={criteria[j].id}
                        className="border border-slate-200 p-2 text-right font-mono text-slate-700"
                      >
                        {formatDecimal(val, 6)}
                      </td>
                    ))}
                    <td className="border border-slate-200 p-2 text-right font-mono font-bold text-indigo-700 bg-indigo-50/40">
                      {formatDecimal(ahp.consistencyRows[i]?.weightedSum ?? 0, 6)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3b & 3c. Consistency Vector, Lambda Max, CI, RI, CR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              3b. Consistency Vector &amp; &lambda;maks
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200 border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-200 p-2 text-left font-semibold text-slate-700">
                      Kriteria
                    </th>
                    <th className="border border-slate-200 p-2 text-right font-semibold text-slate-700">
                      Weighted Sum
                    </th>
                    <th className="border border-slate-200 p-2 text-right font-semibold text-slate-700">
                      Bobot (w)
                    </th>
                    <th className="border border-slate-200 p-2 text-right font-semibold text-slate-700">
                      Consistency Vector
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ahp.consistencyRows.map((row) => (
                    <tr key={row.criterionId}>
                      <td className="border border-slate-200 p-2 font-medium text-slate-800 whitespace-nowrap">
                        {row.code} · {row.name}
                      </td>
                      <td className="border border-slate-200 p-2 text-right font-mono">
                        {formatDecimal(row.weightedSum, 6)}
                      </td>
                      <td className="border border-slate-200 p-2 text-right font-mono">
                        {formatDecimal(row.weight, 6)}
                      </td>
                      <td className="border border-slate-200 p-2 text-right font-mono font-semibold text-slate-900">
                        {formatDecimal(row.consistencyVector, 6)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-indigo-50/60 font-bold text-indigo-950">
                    <td className="border border-slate-200 p-2" colSpan={3}>
                      &lambda;maks (Rata-rata Consistency Vector)
                    </td>
                    <td className="border border-slate-200 p-2 text-right font-mono text-indigo-800">
                      {formatDecimal(ahp.lambdaMax, 6)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              3c. Consistency Ratio (CR) &amp; Kesimpulan
            </h3>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Jumlah Kriteria (n)</span>
                <span className="font-mono font-semibold">{ahp.n}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">&lambda;maks</span>
                <span className="font-mono font-semibold">
                  {formatDecimal(ahp.lambdaMax, 6)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">
                  CI = (&lambda;maks - n) / (n - 1)
                </span>
                <span className="font-mono font-semibold">
                  {formatDecimal(ahp.ci, 6)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">
                  Random Index (RI untuk n={ahp.n})
                </span>
                <span className="font-mono font-semibold">
                  {formatDecimal(ahp.ri, 2)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="font-semibold text-slate-900">CR = CI / RI</span>
                <span
                  className={`font-mono text-base font-bold ${
                    ahp.isConsistent ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {formatDecimal(ahp.cr, 4)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Kesimpulan</span>
                <span
                  className={`font-bold ${
                    ahp.isConsistent ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {ahp.isConsistent
                    ? "KONSISTEN (Bobot layak dipakai)"
                    : "TIDAK KONSISTEN (Perlu tinjau ulang)"}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-[11px] font-semibold text-slate-600 mb-2">
                Tabel Referensi Random Index (RI) Saaty:
              </p>
              <div className="grid grid-cols-5 gap-1 text-[11px] font-mono text-center">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => (
                  <div
                    key={k}
                    className={`rounded border px-1 py-1 ${
                      k === ahp.n
                        ? "bg-indigo-50 border-indigo-300 text-indigo-800 font-bold"
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    n={k}: {ahp.riTable[k]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
