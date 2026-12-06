import { getPool } from "./db.ts";
import { ensureDatabaseInitialized, resetAndSeedDatabase } from "./seed.ts";
import {
  SEED_AHP_RESPONDENTS,
  SEED_ALTERNATIVES,
  SEED_CRITERIA,
} from "./seed-data.ts";

const shouldReset = process.argv.includes("--reset");

async function main() {
  if (shouldReset) {
    await resetAndSeedDatabase();
    console.log(
      `Database fp_spk_smartphone di-reset dan di-seed ulang (${SEED_CRITERIA.length} kriteria, ${SEED_AHP_RESPONDENTS.length} responden Excel, ${SEED_ALTERNATIVES.length} alternatif).`
    );
  } else {
    await ensureDatabaseInitialized();
    console.log(
      `Database fp_spk_smartphone siap dan terisi data awal sesuai Excel (${SEED_CRITERIA.length} kriteria, ${SEED_AHP_RESPONDENTS.length} responden, ${SEED_ALTERNATIVES.length} alternatif).`
    );
  }
  await getPool().end();
}

main().catch((err) => {
  console.error("Gagal inisialisasi database:", err);
  process.exit(1);
});
