import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { clearSpkStateCache, getInitLockState, getPool } from "./db.ts";
import {
  dropAllTablesForFreshMigration,
  runMigrations,
} from "./migrate.ts";
import { hashPassword } from "./password.ts";
import {
  SEED_AHP_RESPONDENTS,
  SEED_ALTERNATIVES,
  SEED_CRITERIA,
} from "./seed-data.ts";

async function createTablesAndSeed(forceReset = false): Promise<void> {
  if (!forceReset) {
    // Fast-path: 1 query via pool untuk memastikan tabel ada & sudah terisi tanpa membuka koneksi TLS tambahan.
    try {
      const pool = getPool();
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT
           (SELECT COUNT(*) FROM criteria) AS c_cnt,
           (SELECT COUNT(*) FROM alternatives) AS a_cnt,
           (SELECT COUNT(*) FROM ahp_respondents) AS r_cnt,
           (SELECT COUNT(*) FROM users) AS u_cnt`
      );
      const counts = rows[0];
      if (
        Number(counts?.c_cnt ?? 0) > 0 &&
        Number(counts?.a_cnt ?? 0) > 0 &&
        Number(counts?.r_cnt ?? 0) > 0 &&
        Number(counts?.u_cnt ?? 0) > 0
      ) {
        return;
      }
    } catch {
      // Tabel/database belum tersedia; lanjut ke migration & seeding penuh.
    }
  } else {
    await dropAllTablesForFreshMigration();
  }

  await runMigrations();
  const pool = getPool();

  const [criteriaCountRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM criteria"
  );
  const criteriaCount = Number(criteriaCountRows[0]?.cnt ?? 0);

  if (criteriaCount === 0) {
    for (const c of SEED_CRITERIA) {
      await pool.query(
        `INSERT INTO criteria (code, name, attribute_type, unit, scale_description, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          c.code,
          c.name,
          c.attributeType,
          c.unit,
          c.scaleDescription,
          c.sortOrder,
        ]
      );
    }
  }

  const [altCountRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM alternatives"
  );
  const altCount = Number(altCountRows[0]?.cnt ?? 0);

  if (altCount === 0) {
    await seedDefaultAlternatives();
  }

  const [respCountRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM ahp_respondents"
  );
  const respCount = Number(respCountRows[0]?.cnt ?? 0);

  if (respCount === 0) {
    await seedDefaultAhpRespondents();
  }

  await seedDefaultAdminUser();
}

export async function seedDefaultAdminUser(): Promise<void> {
  const pool = getPool();
  const [userCountRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM users"
  );
  if (Number(userCountRows[0]?.cnt ?? 0) > 0) {
    return;
  }

  const username = "admin";
  const name = "Administrator";
  const passwordHash = await hashPassword("admin123");

  await pool.query(
    `INSERT IGNORE INTO users (username, name, password_hash)
     VALUES (?, ?, ?)`,
    [username, name, passwordHash]
  );
}

export async function seedDefaultAlternatives(
  upsertAll = false
): Promise<void> {
  const pool = getPool();
  for (const alt of SEED_ALTERNATIVES) {
    if (upsertAll) {
      await pool.query(
        `INSERT INTO alternatives (
          code, name, price, processor_score, ram_gb, storage_gb, battery_mah, camera_score,
          cam_main_mp, cam_uw_mp, cam_tele_mp, cam_front_mp, cam_lens, cam_ois, cam_video
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          price = VALUES(price),
          processor_score = VALUES(processor_score),
          ram_gb = VALUES(ram_gb),
          storage_gb = VALUES(storage_gb),
          battery_mah = VALUES(battery_mah),
          camera_score = VALUES(camera_score),
          cam_main_mp = VALUES(cam_main_mp),
          cam_uw_mp = VALUES(cam_uw_mp),
          cam_tele_mp = VALUES(cam_tele_mp),
          cam_front_mp = VALUES(cam_front_mp),
          cam_lens = VALUES(cam_lens),
          cam_ois = VALUES(cam_ois),
          cam_video = VALUES(cam_video)`,
        [
          alt.code,
          alt.name,
          alt.price,
          alt.processorScore,
          alt.ramGb,
          alt.storageGb,
          alt.batteryMah,
          alt.cameraScore,
          alt.camMainMp,
          alt.camUwMp,
          alt.camTeleMp,
          alt.camFrontMp,
          alt.camLens,
          alt.camOis,
          alt.camVideo,
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO alternatives (
          code, name, price, processor_score, ram_gb, storage_gb, battery_mah, camera_score,
          cam_main_mp, cam_uw_mp, cam_tele_mp, cam_front_mp, cam_lens, cam_ois, cam_video
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          alt.code,
          alt.name,
          alt.price,
          alt.processorScore,
          alt.ramGb,
          alt.storageGb,
          alt.batteryMah,
          alt.cameraScore,
          alt.camMainMp,
          alt.camUwMp,
          alt.camTeleMp,
          alt.camFrontMp,
          alt.camLens,
          alt.camOis,
          alt.camVideo,
        ]
      );
    }
  }
  if (upsertAll) {
    clearSpkStateCache();
  }
}

export async function seedDefaultAhpRespondents(
  resetFirst = false
): Promise<void> {
  const pool = getPool();
  if (resetFirst) {
    await pool.query("DELETE FROM ahp_respondents");
  }
  const [criteriaRows] = await pool.query<RowDataPacket[]>(
    "SELECT id, code FROM criteria ORDER BY sort_order ASC, id ASC"
  );
  const idByCode = new Map<string, number>();
  for (const row of criteriaRows) {
    idByCode.set(String(row.code), Number(row.id));
  }

  for (const resp of SEED_AHP_RESPONDENTS) {
    const [insertRes] = await pool.query<ResultSetHeader>(
      `INSERT IGNORE INTO ahp_respondents (code, name, role, submitted_at)
       VALUES (?, ?, ?, ?)`,
      [resp.code, resp.name, resp.role, resp.submittedAt]
    );

    let respondentId = Number(insertRes.insertId);
    if (!respondentId) {
      const [existing] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM ahp_respondents WHERE code = ?",
        [resp.code]
      );
      respondentId = Number(existing[0]?.id ?? 0);
    }
    if (!respondentId) continue;

    for (const [pairKey, value] of Object.entries(resp.upperPairs)) {
      const [rowCode, colCode] = pairKey.split(":");
      const rowId = idByCode.get(rowCode);
      const colId = idByCode.get(colCode);
      if (!rowId || !colId) continue;

      await pool.query(
        `INSERT IGNORE INTO ahp_respondent_comparisons (respondent_id, row_criterion_id, col_criterion_id, value)
         VALUES (?, ?, ?, ?)`,
        [respondentId, rowId, colId, value]
      );
    }
  }
}

export async function ensureDatabaseInitialized(): Promise<void> {
  const lockState = getInitLockState();
  if (!lockState.__spkDbReadyPromise) {
    lockState.__spkDbReadyPromise = createTablesAndSeed(false).catch((err) => {
      lockState.__spkDbReadyPromise = undefined;
      throw err;
    });
  }
  await lockState.__spkDbReadyPromise;
}

export async function resetAndSeedDatabase(): Promise<void> {
  clearSpkStateCache();
  const lockState = getInitLockState();
  lockState.__spkDbReadyPromise = createTablesAndSeed(true).catch((err) => {
    lockState.__spkDbReadyPromise = undefined;
    throw err;
  });
  await lockState.__spkDbReadyPromise;
}
