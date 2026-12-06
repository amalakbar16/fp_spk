"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { formatDecimal, formatSaatyValue } from "@/lib/format";
import { useSpkData } from "./SpkDataProvider";

export function GeometricMeanClient() {
  const { data, loading, error } = useSpkData();

  const upperPairs = useMemo(() => {
    if (!data) return [];
    const { criteria, ahp } = data;
    const pairs: Array<{
      no: number;
      key: string;
      i: number;
      j: number;
      rowCode: string;
      rowName: string;
      colCode: string;
      colName: string;
      geoValue: number;
      reciprocalValue: number;
    }> = [];

    let no = 1;
    for (let i = 0; i < criteria.length; i++) {
      for (let j = i + 1; j < criteria.length; j++) {
        const geoValue = ahp.pairwiseMatrix[i][j];
        pairs.push({
          no: no++,
          key: `${criteria[i].code}:${criteria[j].code}`,
          i,
          j,
          rowCode: criteria[i].code,
          rowName: criteria[i].name,
          colCode: criteria[j].code,
          colName: criteria[j].name,
          geoValue,
          reciprocalValue: 1 / geoValue,
        });
      }
    }
    return pairs;
  }, [data]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
        {error || "Gagal memuat data Geometric Mean."}
      </div>
    );
  }

  const { criteria, respondents, ahp } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Geometric Mean (Agregasi Bobot Responden)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tahap 2 — Konversi jawaban{" "}
            <strong>{respondents.length} responden</strong> ke skala numerik
            Saaty, perhitungan rata-rata geometrik, dan penyusunan{" "}
            <strong>Matriks Pairwise Comparison</strong> untuk tahap AHP.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/responden"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Responden</span>
          </Link>
          <Link
            href="/ahp"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <span>Perhitungan AHP</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Bagian 1: Konversi Skala Numerik Saaty & Geometric Mean */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Konversi Jawaban Responden ke Skala Numerik Saaty &amp;
            Geometric Mean
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rumus agregasi tiap pasangan kriteria:{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-700">
              a_ij = (&prod; a_ij^(k))^(1/{respondents.length})
            </code>{" "}
            dan nilai resiprokal{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-700">
              a_ji = 1 / a_ij
            </code>
            .
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-semibold">
                <th className="border border-slate-200 p-2 text-center whitespace-nowrap">
                  No
                </th>
                <th className="border border-slate-200 p-2 text-left whitespace-nowrap">
                  Kode
                </th>
                <th className="border border-slate-200 p-2 text-left whitespace-nowrap">
                  Nama Responden
                </th>
                {upperPairs.map((pair) => (
                  <th
                    key={pair.key}
                    className="border border-slate-200 p-2 text-right whitespace-nowrap min-w-[92px]"
                    title={`${pair.no}. ${pair.rowName} vs ${pair.colName}`}
                  >
                    <div className="font-mono text-indigo-700">
                      {pair.no}. {pair.rowCode}:{pair.colCode}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500">
                      {pair.rowName} vs {pair.colName}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {respondents.map((resp, idx) => (
                <tr key={resp.id} className="hover:bg-slate-50">
                  <td className="border border-slate-200 p-2 text-center font-mono text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-200 p-2 font-mono font-semibold text-slate-700 whitespace-nowrap">
                    {resp.code}
                  </td>
                  <td className="border border-slate-200 p-2 font-medium text-slate-900 whitespace-nowrap">
                    {resp.name}
                  </td>
                  {upperPairs.map((pair) => {
                    const val = resp.ahp.pairwiseMatrix[pair.i][pair.j];
                    return (
                      <td
                        key={pair.key}
                        className="border border-slate-200 p-2 text-right font-mono text-slate-700 whitespace-nowrap"
                        title={`Skala Saaty: ${formatSaatyValue(val)}`}
                      >
                        {formatDecimal(val, 4)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="bg-indigo-50/70 font-bold text-indigo-950">
                <td className="border border-slate-200 p-2" colSpan={3}>
                  Geometric Mean (a<sub>ij</sub>)
                </td>
                {upperPairs.map((pair) => (
                  <td
                    key={pair.key}
                    className="border border-slate-200 p-2 text-right font-mono text-indigo-800 whitespace-nowrap"
                  >
                    {formatDecimal(pair.geoValue, 4)}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-100 font-semibold text-slate-700">
                <td className="border border-slate-200 p-2" colSpan={3}>
                  Resiprokal (1 / a<sub>ij</sub>)
                </td>
                {upperPairs.map((pair) => (
                  <td
                    key={pair.key}
                    className="border border-slate-200 p-2 text-right font-mono whitespace-nowrap"
                  >
                    {formatDecimal(pair.reciprocalValue, 4)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Bagian 2: Matriks Perbandingan Berpasangan (Pairwise Comparison) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            2. Matriks Perbandingan Berpasangan (Pairwise Comparison)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Segitiga atas diisi langsung dari baris Geometric Mean, diagonal
            utama bernilai 1, dan segitiga bawah diisi nilai resiprokalnya.
          </p>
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
                    const isUpper = i < j;
                    return (
                      <td
                        key={colCrit.id}
                        className={`border border-slate-200 p-2 text-center font-mono ${
                          isUpper
                            ? "bg-indigo-50/20 font-semibold text-indigo-900"
                            : "bg-slate-50 text-slate-600"
                        }`}
                        title={
                          isUpper
                            ? `Geometric Mean ${rowCrit.code}:${colCrit.code}`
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
                <td className="border border-slate-200 p-2">TOTAL</td>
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

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <span>
            Matriks berpasangan di atas diteruskan ke tahap AHP untuk
            menghitung bobot prioritas dan menguji konsistensi (CR &le; 0,10).
          </span>
          <Link
            href="/ahp"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            <span>Lanjut ke Perhitungan AHP</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
