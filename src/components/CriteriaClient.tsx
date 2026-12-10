"use client";

import { Edit3 } from "lucide-react";
import { useState } from "react";
import type { AttributeType, Criterion } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";
import { useSpkData } from "./SpkDataProvider";

export function CriteriaClient() {
  const { data, loading, error: loadError, refreshSpk } = useSpkData();
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingCrit, setEditingCrit] = useState<Criterion | null>(null);

  async function handleSaveCriterion(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCrit) return;
    try {
      setSaving(true);
      setModalError(null);
      const res = await fetch("/api/admin/criteria", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingCrit),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal memperbarui kriteria.");
      const savedCode = editingCrit.code;
      setEditingCrit(null);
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
        {loadError || "Gagal memuat data kriteria."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">
          Data Kriteria Pemilihan Smartphone
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola definisi, atribut (Cost/Benefit), satuan, dan skala penilaian{" "}
          <strong>{data.criteria.length} kriteria</strong>. Bobot kriteria
          dihitung secara individual dari kuesioner masing-masing responden.
        </p>
      </section>

      {loadError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          {loadError}
        </div>
      )}

      {notice && (
        <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-900">
          {notice}
        </div>
      )}

      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
                <th className="py-2.5 px-3">Kode</th>
                <th className="py-2.5 px-3">Nama Kriteria</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Satuan</th>
                <th className="py-2.5 px-3">Keterangan Skala</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.criteria.map((c) => (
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
                  <td className="py-2.5 px-3 text-xs text-slate-600 min-w-[260px]">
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

      <ModalDialog
        open={editingCrit !== null}
        onClose={() => {
          setEditingCrit(null);
          setModalError(null);
        }}
        title={`Edit Kriteria ${editingCrit?.code ?? ""}`}
      >
        {editingCrit && (
          <form onSubmit={handleSaveCriterion} className="space-y-4">
            {modalError && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              >
                {modalError}
              </div>
            )}
            <div>
              <label
                htmlFor="crit-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Kriteria
              </label>
              <input
                id="crit-name"
                name="name"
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
                <label
                  htmlFor="crit-attr"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Jenis Atribut
                </label>
                <select
                  id="crit-attr"
                  name="attributeType"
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
                <label
                  htmlFor="crit-unit"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Satuan
                </label>
                <input
                  id="crit-unit"
                  name="unit"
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
              <label
                htmlFor="crit-scale"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Definisi &amp; Skala Penilaian
              </label>
              <textarea
                id="crit-scale"
                name="scaleDescription"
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
        )}
      </ModalDialog>
    </div>
  );
}
