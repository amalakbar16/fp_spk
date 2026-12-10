"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { buildQuestionnaireTsv } from "@/lib/excel-tsv";
import {
  formatDecimal,
  formatQuestionnaireLabel,
  formatSaatyValue,
} from "@/lib/format";
import { computeRespondentResult } from "@/lib/respondent-result";
import { AhpCalculationView } from "./AhpCalculationView";
import { CopyTsvButton } from "./CopyTsvButton";
import { EvaluationView } from "./EvaluationView";
import { SawCalculationView } from "./SawCalculationView";
import { useSpkData } from "./SpkDataProvider";

type DetailTab = "ahp" | "saw" | "evaluasi";

function parseDetailTab(raw: string | null): DetailTab {
  if (raw === "saw" || raw === "evaluasi") return raw;
  return "ahp";
}

export function RespondentDetailClient({
  respondentId,
}: {
  respondentId: number;
}) {
  const { data, loading, error } = useSpkData();
  const router = useRouter();
  const searchParams = useSearchParams();
  const switcherId = useId();
  const [activeTab, setActiveTab] = useState<DetailTab>(() =>
    parseDetailTab(searchParams.get("tab"))
  );

  const respondent = useMemo(
    () => data?.respondents.find((r) => r.id === respondentId) ?? null,
    [data?.respondents, respondentId]
  );

  const respondentList = useMemo(
    () => data?.respondents ?? [],
    [data?.respondents]
  );
  const currentIndex = useMemo(
    () => respondentList.findIndex((r) => r.id === respondentId),
    [respondentList, respondentId]
  );
  const prevRespondent =
    currentIndex > 0 ? respondentList[currentIndex - 1] : null;
  const nextRespondent =
    currentIndex >= 0 && currentIndex < respondentList.length - 1
      ? respondentList[currentIndex + 1]
      : null;

  function switchRespondent(targetId: number) {
    if (!Number.isFinite(targetId) || targetId === respondentId) return;
    const query = activeTab === "ahp" ? "" : `?tab=${activeTab}`;
    router.push(`/admin/responden/${targetId}${query}`);
  }

  const result = useMemo(() => {
    if (!data || !respondent) return null;
    return computeRespondentResult(respondent, data.criteria, data.alternatives);
  }, [data, respondent]);

  const questionnairePairs = useMemo(() => {
    if (!data || !respondent) return [];
    const rows: Array<{
      no: number;
      key: string;
      first: string;
      second: string;
      val: number;
    }> = [];
    let no = 1;
    for (let i = 0; i < data.criteria.length; i++) {
      for (let j = i + 1; j < data.criteria.length; j++) {
        const c1 = data.criteria[i];
        const c2 = data.criteria[j];
        const key = `${c1.code}:${c2.code}`;
        rows.push({
          no: no++,
          key,
          first: `${c1.code} · ${c1.name}`,
          second: `${c2.code} · ${c2.name}`,
          val: respondent.upperPairs[key] ?? 1,
        });
      }
    }
    return rows;
  }, [data, respondent]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!data || !respondent || !result) {
    return (
      <div className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs space-y-3">
        <h1 className="text-lg font-bold text-slate-900">
          Responden Tidak Ditemukan
        </h1>
        <p className="text-sm text-slate-600">
          Data responden dengan ID {respondentId} tidak ditemukan atau telah
          dihapus.
        </p>
        <Link
          href="/admin/responden"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Responden</span>
        </Link>
      </div>
    );
  }

  const topAlt = result.saw?.rankings[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header Detail Responden */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <Link
            href="/admin/responden"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Daftar Responden</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={switcherId}
              className="text-xs font-semibold text-slate-600 whitespace-nowrap"
            >
              Ganti Responden:
            </label>
            <select
              id={switcherId}
              value={respondent.id}
              onChange={(e) => switchRespondent(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
            >
              {respondentList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} · {item.name} (CR {formatDecimal(item.ahp.cr, 4)})
                </option>
              ))}
            </select>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  prevRespondent && switchRespondent(prevRespondent.id)
                }
                disabled={!prevRespondent}
                aria-label="Responden sebelumnya"
                title={
                  prevRespondent
                    ? `Sebelumnya: ${prevRespondent.code} · ${prevRespondent.name}`
                    : "Responden pertama"
                }
                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  nextRespondent && switchRespondent(nextRespondent.id)
                }
                disabled={!nextRespondent}
                aria-label="Responden berikutnya"
                title={
                  nextRespondent
                    ? `Berikutnya: ${nextRespondent.code} · ${nextRespondent.name}`
                    : "Responden terakhir"
                }
                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                {respondent.code}
              </span>
              <h1 className="text-xl font-bold text-slate-900">
                {respondent.name}
              </h1>
              <span
                className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold border ${
                  respondent.source === "public"
                    ? "bg-sky-50 text-sky-800 border-sky-200"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {respondent.source === "public" ? "Publik" : "Admin"}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Peran: {respondent.role} · Diisi: {respondent.submittedAt}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold border ${
                respondent.ahp.isConsistent
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-rose-50 text-rose-800 border-rose-200"
              }`}
            >
              {respondent.ahp.isConsistent ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              <span className="font-mono">
                CR = {formatDecimal(respondent.ahp.cr, 4)} ·{" "}
                {respondent.ahp.isConsistent ? "KONSISTEN" : "TIDAK KONSISTEN"}
              </span>
            </span>

            {topAlt && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase text-amber-700 block">
                  Rekomendasi #1
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                  <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  <span>
                    {topAlt.code} · {topAlt.name} (Vi={formatDecimal(topAlt.vi, 4)})
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tab Navigasi Sederhana */}
        <div
          role="tablist"
          aria-label="Tahapan perhitungan responden"
          className="flex flex-wrap gap-2 pt-2 border-t border-slate-200"
        >
          {(
            [
              { id: "ahp", label: "1. Perhitungan AHP" },
              { id: "saw", label: "2. Perhitungan SAW" },
              { id: "evaluasi", label: "3. Evaluasi & Sensitivitas" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === "ahp" && (
        <div className="space-y-6">
          {/* 1. Jawaban Kuesioner */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  1. Jawaban Kuesioner Berpasangan (15 Pasang)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skala perbandingan langsung yang dipilih responden untuk
                  membentuk matriks AHP 6&times;6.
                </p>
              </div>
              <CopyTsvButton
                label="Salin Jawaban ke Excel"
                getText={() =>
                  buildQuestionnaireTsv(respondent, data.criteria)
                }
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border border-slate-200 border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-semibold text-slate-700">
                    <th className="border border-slate-200 p-2 text-center">
                      No
                    </th>
                    <th className="border border-slate-200 p-2 text-left">
                      Pasangan
                    </th>
                    <th className="border border-slate-200 p-2 text-left">
                      Kriteria Pertama
                    </th>
                    <th className="border border-slate-200 p-2 text-left">
                      Kriteria Kedua
                    </th>
                    <th className="border border-slate-200 p-2 text-left">
                      Jawaban Kuesioner
                    </th>
                    <th className="border border-slate-200 p-2 text-right">
                      Nilai Saaty
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {questionnairePairs.map((pair) => (
                    <tr key={pair.key} className="hover:bg-slate-50">
                      <td className="border border-slate-200 p-2 text-center font-mono text-xs text-slate-600">
                        {pair.no}
                      </td>
                      <td className="border border-slate-200 p-2 font-mono text-xs font-semibold text-indigo-700">
                        {pair.key}
                      </td>
                      <td className="border border-slate-200 p-2 text-slate-800">
                        {pair.first}
                      </td>
                      <td className="border border-slate-200 p-2 text-slate-800">
                        {pair.second}
                      </td>
                      <td className="border border-slate-200 p-2 font-medium text-slate-900">
                        {formatQuestionnaireLabel(pair.val)}
                      </td>
                      <td className="border border-slate-200 p-2 text-right font-mono font-semibold text-slate-800">
                        {formatSaatyValue(pair.val)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2–4. Matriks Pairwise -> Normalisasi -> Uji Konsistensi */}
          <AhpCalculationView
            criteria={data.criteria}
            ahp={respondent.ahp}
            sectionOffset={2}
          />
        </div>
      )}

      {activeTab === "saw" && (
        <SawCalculationView
          respondentCode={respondent.code}
          respondentName={respondent.name}
          alternatives={data.alternatives}
          ahp={respondent.ahp}
          saw={result.saw}
        />
      )}

      {activeTab === "evaluasi" && (
        <EvaluationView
          respondent={respondent}
          criteria={data.criteria}
          alternatives={data.alternatives}
          saw={result.saw}
        />
      )}
    </div>
  );
}
