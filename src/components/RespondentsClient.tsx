"use client";

import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { computeNextRespondentCode } from "@/lib/codes";
import { formatDecimal } from "@/lib/format";
import type { AhpRespondent } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";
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

  const summaryById = useMemo(() => {
    const map = new Map<
      number,
      {
        code: string;
        name: string;
        vi: number;
      } | null
    >();
    if (!data) return map;
    for (const s of data.summaries) {
      map.set(s.respondentId, s.topRecommendation);
    }
    return map;
  }, [data]);

  const filteredRespondents = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.respondents;
    return data.respondents.filter(
      (r) =>
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q)
    );
  }, [data, search]);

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
        ? `/api/admin/respondents/${payload.id}`
        : "/api/admin/respondents";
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
      const res = await fetch(`/api/admin/respondents/${deleteTarget.id}`, {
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
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Data Responden Kuesioner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Daftar <strong>{respondents.length} responden konsisten</strong> (CR
            &le; 0,10). Klik <strong>Detail</strong> untuk menelusuri AHP, SAW,
            Evaluasi &amp; Sensitivitas masing-masing individu.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0 self-start md:self-center">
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
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-900"
        >
          {notice}
        </div>
      )}

      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-sm font-semibold text-slate-800">
            Menampilkan {filteredRespondents.length} dari {respondents.length}{" "}
            responden
          </span>
          <search className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cari kode, nama, atau sumber responden"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode (R1), nama, atau sumber..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm"
            />
          </search>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
                <th className="py-2.5 px-3">Kode</th>
                <th className="py-2.5 px-3">Nama &amp; Peran</th>
                <th className="py-2.5 px-3">Tanggal Isi</th>
                <th className="py-2.5 px-3">Sumber</th>
                <th className="py-2.5 px-3 text-right">CR</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Rekomendasi #1</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRespondents.map((resp) => {
                const top = summaryById.get(resp.id) ?? null;
                return (
                  <tr key={resp.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {resp.code}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <p className="font-semibold text-slate-900">{resp.name}</p>
                      <p className="text-[11px] text-slate-500">{resp.role}</p>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {resp.submittedAt}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          resp.source === "public"
                            ? "bg-sky-50 text-sky-800 border-sky-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {resp.source === "public" ? "Publik" : "Admin"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {formatDecimal(resp.ahp.cr, 4)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${
                          resp.ahp.isConsistent
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-rose-50 text-rose-800 border-rose-200"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>
                          {resp.ahp.isConsistent
                            ? "KONSISTEN"
                            : "TIDAK KONSISTEN"}
                        </span>
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {top ? (
                        <div>
                          <p className="inline-flex items-center gap-1 font-medium text-slate-900 text-xs sm:text-sm">
                            <Trophy className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            <span>
                              {top.code} · {top.name}
                            </span>
                          </p>
                          <p className="font-mono text-[11px] text-indigo-700">
                            Vi = {formatDecimal(top.vi, 4)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/responden/${resp.id}`}
                          className="inline-flex items-center gap-1 rounded border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Detail</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setModalError(null);
                            setActionError(null);
                            setEditingRespondent(resp);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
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
                          className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRespondents.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-sm text-slate-500"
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
            Setiap responden hanya dapat disimpan jika Rasio Konsistensi (CR)
            &le; 0,10.
          </span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
          >
            <span>Kembali ke Dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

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

      <ModalDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={`Hapus Responden ${deleteTarget?.code ?? ""}?`}
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Responden{" "}
              <strong>
                {deleteTarget.code} · {deleteTarget.name}
              </strong>{" "}
              akan dihapus secara permanen dari database.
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
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
