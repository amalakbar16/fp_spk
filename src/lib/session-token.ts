import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "spk_admin_session";
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export interface AdminSessionPayload {
  userId: number;
  username: string;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  // Turunkan kunci HMAC 256-bit secara deterministik dari konfigurasi server/DB
  // agar login admin tetap berjalan tanpa mewajibkan SESSION_SECRET di .env.
  const seedMaterial = [
    process.env.DATABASE_URL?.trim() ?? "",
    process.env.DB_HOST?.trim() ?? "",
    process.env.DB_PORT?.trim() ?? "",
    process.env.DB_USER?.trim() ?? "",
    process.env.DB_PASSWORD ?? "",
    process.env.DB_NAME?.trim() ?? "",
    "fp_spk_smartphone_admin_session_v1",
  ].join("|");

  return createHash("sha256").update(seedMaterial).digest("hex");
}

function signData(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createSignedSessionToken(
  payload: Omit<AdminSessionPayload, "exp">,
  nowMs?: number
): { token: string; expiresAt: Date } {
  const issuedAt = nowMs ?? Date.now();
  const exp = issuedAt + SESSION_TTL_MS;
  const fullPayload: AdminSessionPayload = {
    ...payload,
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString(
    "base64url"
  );
  const sig = signData(encoded, getSessionSecret());
  return {
    token: `${encoded}.${sig}`,
    expiresAt: new Date(exp),
  };
}

export function verifySignedSessionToken(
  token: string | undefined | null,
  nowMs?: number
): AdminSessionPayload | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const encoded = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);

  try {
    const expectedSig = signData(encoded, getSessionSecret());
    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;

    const currentMs = nowMs ?? Date.now();
    if (
      typeof parsed.userId !== "number" ||
      !Number.isInteger(parsed.userId) ||
      parsed.userId <= 0 ||
      typeof parsed.username !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= currentMs
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      username: parsed.username,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
