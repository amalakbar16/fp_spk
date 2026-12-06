"use client";

import {
  ArrowRight,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { computeNextRespondentCode } from "@/lib/codes";
import { formatQuestionnaireLabel, formatSaatyValue } from "@/lib/format";
import type { AhpRespondent } from "@/lib/types";
import { RespondentModal } from "./RespondentModal";
import { useSpkData } from "./SpkDataProvider";

export function RespondentsClient() {
  const { data, loading, error: loadError, refreshSpk } = useSpkData();
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRespondent, setEditingRespondent] =
    useState<AhpRespondent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AhpRespondent | null>(null);

  const nextCode = useMemo(
    () => computeNextRespondentCode(data?.respondents ?? []),
    [data?.respondents]
  );

  const filteredRespondents = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.respondents;
    return data.respondents.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
    );
  }, [data, search]);

  const pairColumns = useMemo(() => {
    if (!data) return [];
    const cols: Array<{
      no: number;
      key: string;
      rowCode: string;
      rowName: string;
      colCode: string;
      colName: string;
    }> = [];
    let no = 1;
    for (let i = 0; i < data.criteria.length; i++) {
      for (let j = i + 1; j < data.criteria.length; j++) {
        cols.push({
          no: no++,
          key: `${data.criteria[i].code}:${data.criteria[j].code}`,
          rowCode: data.criteria[i].code,
          rowName: data.criteria[i].name,
          colCode: data.criteria[j].code,
          colName: data.criteria[j].name,
        });
      }
    }
    return cols;
  }, [data]);

  async function handleSaveRespondent(payload: {
    id: number | null;
    code: string;
    name: string;
    role: string;
    upperPairs: Record<string, number>;
  }) {
    try {
      setSaving(true);
      setModalError(null);
      setActionError(null);

      const url = payload.id
        ? `/api/ahp/respondents/${payload.id}`
        : "/api/ahp/respondents";
      const method = payload.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        respondent?: AhpRespondent;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan data responden.");
      }

      const savedCode = json.respondent?.code ?? payload.code;
      setModalOpen(false);
      setEditingRespondent(null);
      setNotice(
        payload.id
          ? `Data responden ${savedCode} (${payload.name}) berhasil diperbarui.`
          : `Responden baru ${savedCode} (${payload.name}) berhasil ditambahkan.`
      );
      await refreshSpk({ silent: true });
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal menyimpan responden."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      setSaving(true);
      setActionError(null);
      const res = await fetch(`/api/ahp/respondents/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal menghapus responden.");

      const deletedCode = deleteTarget.code;
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setNotice(`Responden ${deletedCode} (${deletedName}) berhasil dihapus.`);
      await refreshSpk({ silent: true });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal menghapus responden."
      );
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleResetRespondents() {
    try {
      setSaving(true);
      setActionError(null);
      const res = await fetch("/api/ahp/respondents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal mereset responden.");
      setNotice("Daftar responden dikembalikan ke 10 responden awal Excel.");
      await refreshSpk({ silent: true });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal mereset responden."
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
        {actionError || loadError || "Gagal memuat data responden."}
      </div>
    );
  }

  const error = actionError || loadError;
  const { criteria, respondents } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Data Responden Kuesioner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Tahap 1 — Pengumpulan jawaban kuesioner dari{" "}
            <strong>{respondents.length} responden</strong> untuk{" "}
            <strong>{pairColumns.length} pasangan perbandingan kriteria</strong>
            . Perubahan data otomatis memperbarui{" "}
            <strong>Geometric Mean</strong>, <strong>Perhitungan AHP</strong>,
            dan <strong>SAW</strong>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0 self-start md:self-center">
          <button
            type="button"
            onClick={handleResetRespondents}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset 10 Responden</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setActionError(null);
              setEditingRespondent(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Responden</span>
          </button>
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

      {/* Tabel Responden + Search */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-slate-800">
              {filteredRespondents.length} dari {respondents.length} responden
            </span>
            <span className="text-xs text-slate-500">
              · {pairColumns.length} pasangan perbandingan
            </span>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode (R1), nama, atau peran..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-semibold">
                <th className="border border-slate-200 p-2.5 text-left whitespace-nowrap">
                  Kode
                </th>
                <th className="border border-slate-200 p-2.5 text-left whitespace-nowrap">
                  Nama &amp; Peran
                </th>
                <th className="border border-slate-200 p-2.5 text-left whitespace-nowrap">
                  Waktu Pengisian
                </th>
                {pairColumns.map((pair) => (
                  <th
                    key={pair.key}
                    className="border border-slate-200 p-2.5 text-left whitespace-nowrap min-w-[168px]"
                    title={`${pair.no}. Antara [${pair.rowName}] dan [${pair.colName}], mana yang lebih utama?`}
                  >
                    <div className="font-mono text-[11px] text-indigo-700">
                      {pair.no}. {pair.rowCode} vs {pair.colCode}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">
                      {pair.rowName} vs {pair.colName}
                    </div>
                  </th>
                ))}
                <th className="border border-slate-200 p-2.5 text-right whitespace-nowrap">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRespondents.map((resp) => (
                <tr key={resp.id} className="hover:bg-slate-50">
                  <td className="border border-slate-200 p-2.5 font-mono font-semibold text-slate-800 whitespace-nowrap">
                    {resp.code}
                  </td>
                  <td className="border border-slate-200 p-2.5 whitespace-nowrap">
                    <p className="font-semibold text-slate-900">{resp.name}</p>
                    <p className="text-[11px] text-slate-500">{resp.role}</p>
                  </td>
                  <td className="border border-slate-200 p-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {resp.submittedAt}
                  </td>
                  {pairColumns.map((pair) => {
                    const val = resp.upperPairs[pair.key] ?? 1;
                    const isFirst = val > 1 + 1e-4;
                    const isSecond = val < 1 - 1e-4;
                    return (
                      <td
                        key={pair.key}
                        className="border border-slate-200 p-2.5 whitespace-nowrap align-top"
                      >
                        <div
                          className={`font-medium ${
                            isFirst
                              ? "text-indigo-800"
                              : isSecond
                              ? "text-amber-800"
                              : "text-slate-600"
                          }`}
                        >
                          {formatQuestionnaireLabel(val)}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          Saaty: {formatSaatyValue(val)}
                        </div>
                      </td>
                    );
                  })}
                  <td className="border border-slate-200 p-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setModalError(null);
                          setActionError(null);
                          setEditingRespondent(resp);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(resp)}
                        disabled={respondents.length <= 1 || saving}
                        title={
                          respondents.length <= 1
                            ? "Minimal 1 responden wajib tersisa"
                            : `Hapus ${resp.code}`
                        }
                        className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRespondents.length === 0 && (
                <tr>
                  <td
                    colSpan={pairColumns.length + 4}
                    className="border border-slate-200 py-8 text-center text-sm text-slate-500"
                  >
                    Tidak ada responden yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
          <span>
            Seluruh jawaban kuesioner di atas dikonversi ke skala Saaty dan
            diagregasikan pada tahap berikutnya.
          </span>
          <Link
            href="/geometric-mean"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            <span>Lanjut ke Geometric Mean</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Modal Tambah / Edit Responden */}
      {modalOpen && (
        <RespondentModal
          criteria={criteria}
          initialRespondent={editingRespondent}
          nextCode={nextCode}
          saving={saving}
          error={modalError}
          onClose={() => {
            setModalOpen(false);
            setEditingRespondent(null);
            setModalError(null);
          }}
          onSave={handleSaveRespondent}
        />
      )}

      {/* Modal Konfirmasi Hapus Responden */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 shadow-lg space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Hapus Responden {deleteTarget.code}?
            </h3>
            <p className="text-sm text-slate-600">
              Responden{" "}
              <strong>
                {deleteTarget.code} · {deleteTarget.name}
              </strong>{" "}
              akan dihapus dan bobot Geometric Mean otomatis dihitung ulang.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={saving}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
