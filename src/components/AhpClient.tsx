"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatDecimal, formatPercent } from "@/lib/format";
import type { AttributeType, Criterion } from "@/lib/types";
import { AhpCalculationView } from "./AhpCalculationView";
import { useSpkData } from "./SpkDataProvider";

export function AhpClient() {
  const { data, loading, error: loadError, refreshSpk } = useSpkData();
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingCrit, setEditingCrit] = useState<Criterion | null>(null);

  async function handleSaveCriterion(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCrit) return;
    try {
      setSaving(true);
      setModalError(null);
      setActionError(null);
      const res = await fetch("/api/criteria", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCrit),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal memperbarui kriteria.");
      const savedCode = editingCrit.code;
      setEditingCrit(null);
      setModalError(null);
      setNotice(`Kriteria ${savedCode} berhasil diperbarui.`);
      await refreshSpk({ silent: true });
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal menyimpan kriteria."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
        {actionError || loadError || "Gagal memuat halaman Perhitungan AHP."}
      </div>
    );
  }

  const error = actionError || loadError;
  const { criteria, respondents, ahp } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Perhitungan AHP &amp; Uji Konsistensi
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tahap 3 — Pembobotan prioritas kriteria dari matriks{" "}
            <strong>Geometric Mean ({respondents.length} responden)</strong>{" "}
            beserta verifikasi konsistensi (<strong>CR &le; 0,10</strong>).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold border ${
              ahp.isConsistent
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {ahp.isConsistent ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span className="font-mono">
              CR = {formatDecimal(ahp.cr, 4)} ·{" "}
              {ahp.isConsistent ? "KONSISTEN" : "TIDAK KONSISTEN"}
            </span>
          </span>
          <Link
            href="/geometric-mean"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Geometric Mean</span>
          </Link>
          <Link
            href="/saw"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <span>Perhitungan SAW</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-900">
          {notice}
        </div>
      )}

      {/* Tahap 1–3: Pairwise Comparison -> Normalisasi -> Uji Konsistensi (termasuk A x w) */}
      <AhpCalculationView
        criteria={criteria}
        ahp={ahp}
        sectionOffset={1}
      />

      {/* Tahap 4: Ringkasan Kriteria & Pengaturan Metadata Kriteria */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              4. Ringkasan Bobot Akhir &amp; Metadata Kriteria
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bobot prioritas akhir yang digunakan pada tahap Perhitungan SAW
              beserta definisi atribut (Cost/Benefit) dan satuan tiap kriteria.
            </p>
          </div>
          <Link
            href="/saw"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            <span>Lanjut ke Perhitungan SAW</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
                <th className="py-2.5 px-3">Kode</th>
                <th className="py-2.5 px-3">Kriteria</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Satuan</th>
                <th className="py-2.5 px-3 text-right">Bobot Prioritas</th>
                <th className="py-2.5 px-3 text-right">Persentase</th>
                <th className="py-2.5 px-3">Keterangan Skala</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {criteria.map((c, idx) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                    {c.code}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                    {c.name}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${
                        c.attributeType === "cost"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-emerald-50 text-emerald-800 border-emerald-200"
                      }`}
                    >
                      {c.attributeType === "cost" ? "Cost" : "Benefit"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                    {c.unit}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-indigo-700 font-semibold">
                    {formatDecimal(ahp.weights[idx] ?? 0, 4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700 font-medium">
                    {formatPercent(ahp.weights[idx] ?? 0)}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600 min-w-[240px]">
                    {c.scaleDescription}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setModalError(null);
                        setEditingCrit({ ...c });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Edit Kriteria */}
      {editingCrit && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 p-6 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Edit Kriteria {editingCrit.code}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingCrit(null);
                  setModalError(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCriterion} className="mt-4 space-y-4">
              {modalError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  {modalError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kriteria
                </label>
                <input
                  type="text"
                  required
                  value={editingCrit.name}
                  onChange={(e) =>
                    setEditingCrit({ ...editingCrit, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Atribut
                  </label>
                  <select
                    value={editingCrit.attributeType}
                    onChange={(e) =>
                      setEditingCrit({
                        ...editingCrit,
                        attributeType: e.target.value as AttributeType,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="benefit">Benefit</option>
                    <option value="cost">Cost</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Satuan
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCrit.unit}
                    onChange={(e) =>
                      setEditingCrit({ ...editingCrit, unit: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Definisi &amp; Skala Penilaian
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingCrit.scaleDescription}
                  onChange={(e) =>
                    setEditingCrit({
                      ...editingCrit,
                      scaleDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCrit(null);
                    setModalError(null);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
