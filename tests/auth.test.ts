import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";
import {
  createSignedSessionToken,
  verifySignedSessionToken,
} from "../src/lib/session-token.ts";

test("Password hashing menggunakan scrypt acak dan timingSafeEqual bekerja benar", async () => {
  const hash1 = await hashPassword("Rahasia123!");
  const hash2 = await hashPassword("Rahasia123!");

  assert.notEqual(hash1, hash2);
  assert.ok(hash1.startsWith("scrypt$"));
  assert.equal(await verifyPassword("Rahasia123!", hash1), true);
  assert.equal(await verifyPassword("Rahasia123!", hash2), true);
  assert.equal(await verifyPassword("SalahPassword", hash1), false);
  assert.equal(await verifyPassword("", hash1), false);
  assert.equal(await verifyPassword("Rahasia123!", "format-rusak"), false);

  await assert.rejects(() => hashPassword("pendek"));
});

test("Signed session token memverifikasi payload valid, menolak manipulasi, dan menolak token kedaluwarsa", () => {
  const now = 1_700_000_000_000;
  const { token, expiresAt } = createSignedSessionToken(
    { userId: 42, username: "admin" },
    now
  );

  assert.ok(expiresAt.getTime() > now);
  const parsed = verifySignedSessionToken(token, now + 1000);
  assert.deepEqual(parsed, {
    userId: 42,
    username: "admin",
    exp: expiresAt.getTime(),
  });

  // Token yang diubah isinya harus ditolak
  const tampered = "a" + token.slice(1);
  assert.equal(verifySignedSessionToken(tampered, now + 1000), null);

  // Token kedaluwarsa harus ditolak
  assert.equal(verifySignedSessionToken(token, expiresAt.getTime() + 1), null);

  // Token kosong/rusak harus ditolak
  assert.equal(verifySignedSessionToken(undefined), null);
  assert.equal(verifySignedSessionToken("invalid-token"), null);
});

test("Signed session token tetap bekerja di mode production tanpa SESSION_SECRET di env", () => {
  const mutableEnv = process.env as Record<string, string | undefined>;
  const prevNodeEnv = mutableEnv.NODE_ENV;
  const prevSecret = mutableEnv.SESSION_SECRET;
  try {
    mutableEnv.NODE_ENV = "production";
    delete mutableEnv.SESSION_SECRET;

    const now = 1_700_000_000_000;
    const { token } = createSignedSessionToken(
      { userId: 7, username: "admin" },
      now
    );
    const parsed = verifySignedSessionToken(token, now + 500);
    assert.equal(parsed?.userId, 7);
    assert.equal(parsed?.username, "admin");
  } finally {
    mutableEnv.NODE_ENV = prevNodeEnv;
    if (prevSecret !== undefined) {
      mutableEnv.SESSION_SECRET = prevSecret;
    } else {
      delete mutableEnv.SESSION_SECRET;
    }
  }
});
