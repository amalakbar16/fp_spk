"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LocateFixed,
  Sparkles,
} from "lucide-react";
import { useId, useMemo, useState } from "react";
import { closestSaatyValue, SAATY_SCALE_OPTIONS } from "@/lib/ahp";
import {
  diagnoseAhpConsistency,
  type ConsistencySuggestion,
} from "@/lib/consistency-diagnosis";
import { formatDecimal, formatQuestionnaireLabel } from "@/lib/format";
import type { AhpRespondent, Criterion } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";

interface RespondentModalProps {
  criteria: Criterion[];
  initialRespondent: AhpRespondent | null;
  nextCode: string;
  saving: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (payload: {
    id: number | null;
    code: string;
    name: string;
    role: string;
    upperPairs: Record<string, number>;
  }) => Promise<void>;
}

function buildDefaultPairs(criteria: Criterion[]): Record<string, number> {
  const pairs: Record<string, number> = {};
  for (let i = 0; i < criteria.length; i++) {
    for (let j = i + 1; j < criteria.length; j++) {
      pairs[`${criteria[i].code}:${criteria[j].code}`] = 1;
    }
  }
  return pairs;
}

export function RespondentModal({
  criteria,
  initialRespondent,
  nextCode,
  saving,
  error,
  onClose,
  onSave,
}: RespondentModalProps) {
  const formUid = useId();
  const diagnosisListId = useId();
  const [code, setCode] = useState(initialRespondent?.code ?? nextCode);
  const [name, setName] = useState(initialRespondent?.name ?? "");
  const [role, setRole] = useState(
    initialRespondent?.role ?? "Mahasiswa Aktif"
  );
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const [upperPairs, setUpperPairs] = useState<Record<string, number>>(() => {
    const base = buildDefaultPairs(criteria);
    if (!initialRespondent) return base;
    for (const key of Object.keys(base)) {
      if (initialRespondent.upperPairs[key] !== undefined) {
        base[key] = closestSaatyValue(initialRespondent.upperPairs[key]);
      }
    }
    return base;
  });

  const pairItems = useMemo(() => {
    const items: Array<{ key: string; row: Criterion; col: Criterion }> = [];
    for (let i = 0; i < criteria.length; i++) {
      for (let j = i + 1; j < criteria.length; j++) {
        items.push({
          key: `${criteria[i].code}:${criteria[j].code}`,
          row: criteria[i],
          col: criteria[j],
        });
      }
    }
    return items;
  }, [criteria]);

  const diagnosis = useMemo(() => {
    if (criteria.length === 0) return null;
    return diagnoseAhpConsistency(criteria, upperPairs);
  }, [criteria, upperPairs]);

  const liveAhp = diagnosis?.ahp ?? null;
  const isConsistent = diagnosis?.isConsistent ?? false;
  const suggestions = useMemo(
    () => diagnosis?.suggestions ?? [],
    [diagnosis]
  );

  const suggestionByPair = useMemo(() => {
    const map = new Map<string, { rank: number; item: ConsistencySuggestion }>();
    suggestions.forEach((item, index) => {
      map.set(item.pairKey, { rank: index + 1, item });
    });
    return map;
  }, [suggestions]);

  const visibleSuggestions = showAllSuggestions
    ? suggestions
    : suggestions.slice(0, 3);

  function applySuggestion(pairKey: string, suggestedValue: number) {
    setUpperPairs((prev) => ({
      ...prev,
      [pairKey]: suggestedValue,
    }));
  }

  function focusPairControl(pairKey: string) {
    const target = document.getElementById(`${formUid}-pair-${pairKey}`);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.focus({ preventScroll: true });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isConsistent) return;
    await onSave({
      id: initialRespondent?.id ?? null,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      role: role.trim() || "Mahasiswa Aktif",
      upperPairs,
    });
  }

  return (
    <ModalDialog
      open={true}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      title={
        initialRespondent
          ? `Edit Responden ${initialRespondent.code}`
          : "Tambah Responden Kuesioner"
      }
      subtitle="Isi identitas dan 15 jawaban perbandingan berpasangan skala ganjil Saaty (1, 3, 5, 7, 9). Wajib konsisten (CR ≤ 0,10)."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {liveAhp && (
          <div
            className={`rounded-lg border px-3.5 py-2.5 space-y-3 text-xs ${
              isConsistent
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900"
            }`}
          >
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 font-semibold">
                {isConsistent ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                )}
                <span>
                  Uji Konsistensi Langsung: CR ={" "}
                  <span className="font-mono">
                    {formatDecimal(liveAhp.cr, 4)}
                  </span>{" "}
                  · {isConsistent ? "KONSISTEN (Siap Disimpan)" : "TIDAK KONSISTEN"}
                </span>
              </div>
              {!isConsistent && (
                <span className="text-[11px] font-medium">
                  Sesuaikan jawaban agar CR &le; 0,1000 sebelum menyimpan.
                </span>
              )}
            </div>

            {!isConsistent && (
              <div className="border-t border-rose-200/80 pt-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-rose-950">
                    Pertanyaan pemicu ketidakkonsistenan (urut dampak terbesar):
                  </p>
                  {suggestions.length > 3 && (
                    <button
                      type="button"
                      aria-expanded={showAllSuggestions}
                      aria-controls={diagnosisListId}
                      onClick={() => setShowAllSuggestions((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-rose-800 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                    >
                      {showAllSuggestions ? (
                        <>
                          Ringkas (3 teratas)
                          <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Lihat semua ({suggestions.length})
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {suggestions.length > 0 ? (
                  <ul id={diagnosisListId} className="space-y-1.5">
                    {visibleSuggestions.map((s, idx) => {
                      const willBeConsistent = s.projectedCr <= 0.1 + 1e-9;
                      return (
                        <li
                          key={s.pairKey}
                          className="rounded-md border border-rose-200/80 bg-white/90 px-2.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  idx === 0
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                Pemicu #{idx + 1}
                              </span>
                              <span className="font-semibold text-slate-900">
                                #{s.questionNo} · {s.firstCriterion.name} vs{" "}
                                {s.secondCriterion.name}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                ({s.pairKey})
                              </span>
                              <span
                                className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                  willBeConsistent
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                CR &rarr; {formatDecimal(s.projectedCr, 4)}
                                {willBeConsistent ? " (Konsisten)" : ""}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-700 flex flex-wrap items-center gap-1">
                              <span>Saat ini:</span>
                              <span className="font-mono font-semibold text-rose-700">
                                Skala {s.currentSaaty}
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className="h-3 w-3 text-slate-400"
                              />
                              <span>Saran:</span>
                              <span className="font-mono font-semibold text-emerald-700">
                                Skala {s.suggestedSaaty} ({s.suggestedLabel})
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => focusPairControl(s.pairKey)}
                              aria-label={`Fokus ke pertanyaan ${s.questionNo}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                            >
                              <LocateFixed className="h-3 w-3" />
                              Lihat #{s.questionNo}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                applySuggestion(s.pairKey, s.suggestedValue)
                              }
                              aria-label={`Terapkan saran skala ${s.suggestedSaaty} untuk pertanyaan ${s.questionNo}`}
                              className="inline-flex items-center gap-1 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                            >
                              <Sparkles className="h-3 w-3" />
                              Terapkan
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-[11px] text-rose-800">
                    Kombinasi jawaban sedikit melewati ambang konsistensi;
                    sesuaikan nilai skala ekstrem (9 atau 1/9) pada beberapa
                    pasangan hingga CR &le; 0,1000.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="resp-code"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Kode
            </label>
            <input
              id="resp-code"
              name="code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
            />
          </div>
          <div className="sm:col-span-6">
            <label
              htmlFor="resp-name"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Lengkap / Inisial
            </label>
            <input
              id="resp-name"
              name="name"
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-4">
            <label
              htmlFor="resp-role"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Status / Peran
            </label>
            <input
              id="resp-role"
              name="role"
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="text-xs font-bold text-slate-800">
            {pairItems.length} Pasangan Perbandingan Kriteria (Pertama vs Kedua)
          </legend>
          <p className="text-[11px] text-slate-500">
            Skala 3, 5, 7, 9 berarti Kriteria Pertama lebih utama; Skala 1 sama
            penting; Pecahan 1/3, 1/5, 1/7, 1/9 berarti Kriteria Kedua lebih
            utama.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {pairItems.map((item, idx) => {
              const selectedVal = closestSaatyValue(upperPairs[item.key] ?? 1);
              const selectId = `${formUid}-pair-${item.key}`;
              const hintId = `${formUid}-hint-${item.key}`;
              const flagged = !isConsistent
                ? suggestionByPair.get(item.key)
                : undefined;
              const isTopTrigger = flagged?.rank === 1;

              return (
                <div
                  key={item.key}
                  className={`rounded-lg border p-2.5 space-y-1.5 transition-colors ${
                    isTopTrigger
                      ? "border-rose-300 bg-rose-50/50 ring-1 ring-rose-200"
                      : flagged
                      ? "border-amber-300 bg-amber-50/40"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <label
                      htmlFor={selectId}
                      className="block text-xs font-medium text-slate-700"
                    >
                      {idx + 1}. Antara{" "}
                      <span className="font-semibold text-slate-900">
                        [{item.row.name}]
                      </span>{" "}
                      dan{" "}
                      <span className="font-semibold text-slate-900">
                        [{item.col.name}]
                      </span>
                      <span className="ml-1 font-mono text-[11px] text-slate-500">
                        ({item.row.code} vs {item.col.code})
                      </span>
                    </label>
                    {flagged && (
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          isTopTrigger
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        Pemicu #{flagged.rank}
                      </span>
                    )}
                  </div>
                  <select
                    id={selectId}
                    name={`pair-${item.key}`}
                    value={selectedVal}
                    aria-invalid={flagged ? "true" : "false"}
                    aria-describedby={flagged ? hintId : undefined}
                    onChange={(e) =>
                      setUpperPairs((prev) => ({
                        ...prev,
                        [item.key]: Number(e.target.value),
                      }))
                    }
                    className={`w-full rounded border bg-white px-2 py-1.5 text-xs font-mono text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 ${
                      isTopTrigger
                        ? "border-rose-400 focus-visible:outline-rose-600"
                        : flagged
                        ? "border-amber-400 focus-visible:outline-amber-600"
                        : "border-slate-300 focus-visible:outline-indigo-600"
                    }`}
                  >
                    {SAATY_SCALE_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500">
                    Jawaban kuesioner:{" "}
                    <span className="font-medium text-slate-700">
                      {formatQuestionnaireLabel(selectedVal)}
                    </span>
                  </p>
                  {flagged && (
                    <div
                      id={hintId}
                      className="rounded border border-rose-200/80 bg-white/90 px-2 py-1.5 text-[11px] text-slate-700 flex items-center justify-between gap-2"
                    >
                      <span>
                        Saran:{" "}
                        <strong className="font-mono text-emerald-700">
                          Skala {flagged.item.suggestedSaaty}
                        </strong>{" "}
                        <span className="font-mono text-slate-500">
                          (CR &rarr;{" "}
                          {formatDecimal(flagged.item.projectedCr, 4)})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          applySuggestion(
                            item.key,
                            flagged.item.suggestedValue
                          )
                        }
                        aria-label={`Terapkan saran skala ${flagged.item.suggestedSaaty} untuk pertanyaan ${idx + 1}`}
                        className="shrink-0 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600"
                      >
                        Terapkan
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving || !isConsistent}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving
              ? "Menyimpan..."
              : initialRespondent
              ? "Simpan Perubahan"
              : "Tambah Responden"}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
