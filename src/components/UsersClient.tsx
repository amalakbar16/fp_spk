"use client";

import { Edit3, Plus, Search, Trash2, UserCog } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminUser } from "@/lib/user-repository";
import { ModalDialog } from "./ModalDialog";

interface UserFormState {
  id: number | null;
  username: string;
  name: string;
  password: string;
}

export function UsersClient() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState<UserFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const fetchUsersData = useCallback(async () => {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    const json = (await res.json()) as {
      users?: AdminUser[];
      currentUserId?: number;
      error?: string;
    };
    if (!res.ok) throw new Error(json.error || "Gagal memuat daftar pengguna.");
    return {
      users: json.users ?? [],
      currentUserId: json.currentUserId ?? null,
    };
  }, []);

  const reloadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const result = await fetchUsersData();
      setUsers(result.users);
      setCurrentUserId(result.currentUserId);
      setActionError(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memuat pengguna."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchUsersData]);

  useEffect(() => {
    let active = true;
    fetchUsersData()
      .then((result) => {
        if (!active) return;
        setUsers(result.users);
        setCurrentUserId(result.currentUserId);
        setActionError(null);
      })
      .catch((err) => {
        if (!active) return;
        setActionError(
          err instanceof Error ? err.message : "Gagal memuat pengguna."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchUsersData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q)
    );
  }, [users, search]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    try {
      setSaving(true);
      setModalError(null);
      const isEdit = form.id !== null;
      const url = isEdit
        ? `/api/admin/users/${form.id}`
        : "/api/admin/users";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          name: form.name,
          password: form.password,
        }),
      });
      const json = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan pengguna.");

      setNotice(
        isEdit
          ? `Akun admin @${json.user?.username} berhasil diperbarui.`
          : `Akun admin baru @${json.user?.username} berhasil ditambahkan.`
      );
      setForm(null);
      await reloadUsers();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Gagal menyimpan pengguna."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      setSaving(true);
      setActionError(null);
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Gagal menghapus pengguna.");
      setNotice(`Akun admin @${deleteTarget.username} berhasil dihapus.`);
      setDeleteTarget(null);
      await reloadUsers();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal menghapus pengguna."
      );
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Manajemen Pengguna Admin
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola akun pengelola yang memiliki akses ke dashboard admin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setActionError(null);
            setForm({ id: null, username: "", name: "", password: "" });
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 self-start md:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Admin</span>
        </button>
      </section>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800"
        >
          {actionError}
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
          <span className="text-sm font-semibold text-slate-800 inline-flex items-center gap-2">
            <UserCog className="h-4 w-4 text-indigo-600" />
            <span>
              Menampilkan {filtered.length} dari {users.length} akun admin
            </span>
          </span>
          <search className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cari username atau nama admin"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari username atau nama..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm"
            />
          </search>
        </div>

        {loading && users.length === 0 ? (
          <div className="h-40 rounded-lg bg-slate-100 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-3">Username</th>
                  <th className="py-2.5 px-3">Nama Lengkap</th>
                  <th className="py-2.5 px-3">Dibuat</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((user) => {
                  const isSelf = user.id === currentUserId;
                  const disableDelete = isSelf || users.length <= 1;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-xs font-semibold text-slate-800">
                        @{user.username}
                        {isSelf && (
                          <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-sans font-semibold text-indigo-700 border border-indigo-200">
                            Anda
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {user.name}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                        {user.createdAt}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setModalError(null);
                              setForm({
                                id: user.id,
                                username: user.username,
                                name: user.name,
                                password: "",
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={disableDelete}
                            title={
                              isSelf
                                ? "Tidak dapat menghapus akun sendiri"
                                : users.length <= 1
                                ? "Minimal 1 akun admin harus tersisa"
                                : `Hapus @${user.username}`
                            }
                            onClick={() => setDeleteTarget(user)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-sm text-slate-500"
                    >
                      Tidak ada pengguna yang cocok dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ModalDialog
        open={form !== null}
        onClose={() => {
          setForm(null);
          setModalError(null);
        }}
        title={
          form?.id !== null
            ? `Edit Admin @${form?.username ?? ""}`
            : "Tambah Akun Admin Baru"
        }
        subtitle="Password disimpan dengan hash acak scrypt dan tidak pernah ditampilkan kembali."
      >
        {form && (
          <form onSubmit={handleSubmit} className="space-y-4">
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
                htmlFor="user-username"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Username
              </label>
              <input
                id="user-username"
                name="username"
                type="text"
                required
                minLength={3}
                maxLength={50}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value })
                }
                placeholder="contoh: operator1"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label
                htmlFor="user-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nama Lengkap
              </label>
              <input
                id="user-name"
                name="name"
                type="text"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama pengelola"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="user-password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                {form.id !== null
                  ? "Password Baru (kosongkan jika tidak ingin mengubah)"
                  : "Password (minimal 8 karakter)"}
              </label>
              <input
                id="user-password"
                name="password"
                type="password"
                required={form.id === null}
                minLength={form.id === null ? 8 : undefined}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                placeholder={
                  form.id !== null ? "Biarkan kosong bila tetap" : "Minimal 8 karakter"
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  setModalError(null);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Akun"}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      <ModalDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={`Hapus Akun @${deleteTarget?.username ?? ""}?`}
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Akun admin <strong>{deleteTarget.name}</strong> (@
              {deleteTarget.username}) akan dihapus permanen dan tidak bisa
              login kembali.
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
                onClick={handleDelete}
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
