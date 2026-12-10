import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "./db.ts";
import {
  hashPassword,
  MIN_PASSWORD_LENGTH,
  verifyPassword,
} from "./password.ts";
import { ensureDatabaseInitialized } from "./seed.ts";

export interface AdminUser {
  id: number;
  username: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserAuthRecord extends AdminUser {
  passwordHash: string;
}

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  name: string;
  password_hash?: string;
  created_at: string | Date;
  updated_at: string | Date;
}

function formatSqlDate(val: string | Date): string {
  if (val instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${val.getFullYear()}-${pad(val.getMonth() + 1)}-${pad(
      val.getDate()
    )} ${pad(val.getHours())}:${pad(val.getMinutes())}:${pad(
      val.getSeconds()
    )}`;
  }
  return String(val);
}

function mapAdminUser(row: UserRow): AdminUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    name: String(row.name),
    createdAt: formatSqlDate(row.created_at),
    updatedAt: formatSqlDate(row.updated_at),
  };
}

function validateUsername(raw: string): string {
  const cleaned = raw?.trim().toLowerCase() ?? "";
  if (!/^[a-z0-9_.-]{3,50}$/.test(cleaned)) {
    throw new Error(
      "Username harus 3–50 karakter dan hanya boleh huruf kecil, angka, titik, strip, atau underscore."
    );
  }
  return cleaned;
}

function validateDisplayName(raw: string): string {
  const cleaned = raw?.trim() ?? "";
  if (!cleaned || cleaned.length > 100) {
    throw new Error("Nama pengguna wajib diisi (maksimal 100 karakter).");
  }
  return cleaned;
}

export async function findUserAuthByUsername(
  username: string
): Promise<AdminUserAuthRecord | null> {
  await ensureDatabaseInitialized();
  const cleaned = username.trim().toLowerCase();
  if (!cleaned) return null;

  const pool = getPool();
  const [rows] = await pool.query<UserRow[]>(
    `SELECT id, username, name, password_hash, created_at, updated_at
     FROM users WHERE username = ? LIMIT 1`,
    [cleaned]
  );
  if (rows.length === 0 || !rows[0].password_hash) {
    return null;
  }
  return {
    ...mapAdminUser(rows[0]),
    passwordHash: String(rows[0].password_hash),
  };
}

export async function findAdminUserById(id: number): Promise<AdminUser | null> {
  await ensureDatabaseInitialized();
  const pool = getPool();
  const [rows] = await pool.query<UserRow[]>(
    `SELECT id, username, name, created_at, updated_at
     FROM users WHERE id = ? LIMIT 1`,
    [id]
  );
  if (rows.length === 0) return null;
  return mapAdminUser(rows[0]);
}

export async function getAllAdminUsers(): Promise<AdminUser[]> {
  await ensureDatabaseInitialized();
  const pool = getPool();
  const [rows] = await pool.query<UserRow[]>(
    `SELECT id, username, name, created_at, updated_at
     FROM users ORDER BY id ASC`
  );
  return rows.map(mapAdminUser);
}

export async function createAdminUser(input: {
  username: string;
  name: string;
  password: string;
}): Promise<AdminUser> {
  await ensureDatabaseInitialized();
  const username = validateUsername(input.username);
  const name = validateDisplayName(input.name);
  const password = input.password ?? "";
  const passwordHash = await hashPassword(password);

  const pool = getPool();
  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO users (username, name, password_hash)
     VALUES (?, ?, ?)`,
    [username, name, passwordHash]
  );

  const created = await findAdminUserById(res.insertId);
  if (!created) {
    throw new Error("Gagal membaca data pengguna yang baru dibuat.");
  }
  return created;
}

export async function updateAdminUser(
  id: number,
  input: { username: string; name: string; password?: string }
): Promise<AdminUser> {
  await ensureDatabaseInitialized();
  const username = validateUsername(input.username);
  const name = validateDisplayName(input.name);
  const pool = getPool();

  if (input.password && input.password.length > 0) {
    const passwordHash = await hashPassword(input.password);
    const [res] = await pool.query<ResultSetHeader>(
      `UPDATE users SET username = ?, name = ?, password_hash = ? WHERE id = ?`,
      [username, name, passwordHash, id]
    );
    if (res.affectedRows === 0) {
      throw new Error("Pengguna tidak ditemukan.");
    }
  } else {
    const [res] = await pool.query<ResultSetHeader>(
      `UPDATE users SET username = ?, name = ? WHERE id = ?`,
      [username, name, id]
    );
    if (res.affectedRows === 0) {
      throw new Error("Pengguna tidak ditemukan.");
    }
  }

  const updated = await findAdminUserById(id);
  if (!updated) {
    throw new Error("Pengguna tidak ditemukan.");
  }
  return updated;
}

export async function deleteAdminUser(
  id: number,
  actingUserId: number
): Promise<void> {
  await ensureDatabaseInitialized();
  if (id === actingUserId) {
    throw new Error("Anda tidak dapat menghapus akun yang sedang digunakan login.");
  }

  const pool = getPool();
  const [countRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM users"
  );
  if (Number(countRows[0]?.cnt ?? 0) <= 1) {
    throw new Error("Minimal harus tersisa 1 akun admin.");
  }

  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM users WHERE id = ?",
    [id]
  );
  if (res.affectedRows === 0) {
    throw new Error("Pengguna tidak ditemukan.");
  }
}

export async function changeOwnPassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await ensureDatabaseInitialized();
  if (!currentPassword) {
    throw new Error("Password lama wajib diisi.");
  }
  if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password baru minimal ${MIN_PASSWORD_LENGTH} karakter.`);
  }

  const pool = getPool();
  const [rows] = await pool.query<UserRow[]>(
    `SELECT id, password_hash FROM users WHERE id = ? LIMIT 1`,
    [userId]
  );
  if (rows.length === 0 || !rows[0].password_hash) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const matches = await verifyPassword(
    currentPassword,
    String(rows[0].password_hash)
  );
  if (!matches) {
    throw new Error("Password lama yang dimasukkan tidak sesuai.");
  }

  const nextHash = await hashPassword(newPassword);
  await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [
    nextHash,
    userId,
  ]);
}
