import { formatQuestionnaireLabel } from "./format.ts";
import type {
  AhpRespondent,
  AhpResult,
  Criterion,
  SawResult,
} from "./types.ts";

function sanitizeCell(val: string | number): string {
  return String(val).replace(/[\t\r\n]+/g, " ").trim();
}

function toTsv(rows: Array<Array<string | number>>): string {
  return rows.map((row) => row.map(sanitizeCell).join("\t")).join("\n");
}

function formatNum(val: number, digits = 6): string {
  if (!Number.isFinite(val)) return "0";
  return Number(val.toFixed(digits)).toString();
}

export function buildQuestionnaireTsv(
  respondent: AhpRespondent,
  criteria: Criterion[]
): string {
  const rows: Array<Array<string | number>> = [
    [
      "No",
      "Pasangan",
      "Kriteria Pertama",
      "Kriteria Kedua",
      "Jawaban Kuesioner",
      "Skala Saaty",
    ],
  ];

  let no = 1;
  for (let i = 0; i < criteria.length; i++) {
    for (let j = i + 1; j < criteria.length; j++) {
      const c1 = criteria[i];
      const c2 = criteria[j];
      const key = `${c1.code}:${c2.code}`;
      const val = respondent.upperPairs[key] ?? 1;
      rows.push([
        no++,
        key,
        `${c1.code} - ${c1.name}`,
        `${c2.code} - ${c2.name}`,
        formatQuestionnaireLabel(val),
        formatNum(val, 6),
      ]);
    }
  }

  return toTsv(rows);
}

export function buildPairwiseMatrixTsv(
  criteria: Criterion[],
  ahp: AhpResult
): string {
  const rows: Array<Array<string | number>> = [
    ["Kriteria", ...criteria.map((c) => `${c.code} (${c.name})`)],
  ];

  criteria.forEach((crit, i) => {
    rows.push([
      `${crit.code} (${crit.name})`,
      ...ahp.pairwiseMatrix[i].map((v) => formatNum(v, 6)),
    ]);
  });

  rows.push(["TOTAL KOLOM", ...ahp.columnSums.map((s) => formatNum(s, 6))]);
  return toTsv(rows);
}

export function buildAhpWeightsTsv(
  criteria: Criterion[],
  ahp: AhpResult
): string {
  const rows: Array<Array<string | number>> = [
    [
      "Kode",
      "Kriteria",
      "Bobot Prioritas (w)",
      "Weighted Sum",
      "Consistency Vector",
    ],
  ];

  criteria.forEach((crit, i) => {
    const cRow = ahp.consistencyRows[i];
    rows.push([
      crit.code,
      crit.name,
      formatNum(ahp.weights[i] ?? 0, 8),
      formatNum(cRow?.weightedSum ?? 0, 8),
      formatNum(cRow?.consistencyVector ?? 0, 8),
    ]);
  });

  rows.push([]);
  rows.push(["Lambda Max", formatNum(ahp.lambdaMax, 8)]);
  rows.push(["CI", formatNum(ahp.ci, 8)]);
  rows.push(["RI", formatNum(ahp.ri, 2)]);
  rows.push(["CR", formatNum(ahp.cr, 8)]);
  rows.push([
    "Status",
    ahp.isConsistent ? "KONSISTEN (CR <= 0.10)" : "TIDAK KONSISTEN (CR > 0.10)",
  ]);

  return toTsv(rows);
}

export function buildSawNormalizedTsv(saw: SawResult): string {
  const rows: Array<Array<string | number>> = [
    ["Kode", "Alternatif", ...saw.criteriaStats.map((s) => `${s.code} (${s.name})`)],
  ];

  for (const row of saw.rows) {
    rows.push([
      row.code,
      row.name,
      ...row.normalizedValues.map((v) => formatNum(v, 8)),
    ]);
  }

  return toTsv(rows);
}

export function buildSawRankingsTsv(saw: SawResult): string {
  const rows: Array<Array<string | number>> = [
    [
      "Peringkat",
      "Kode",
      "Smartphone",
      ...saw.criteriaStats.map((s) => `W*R ${s.code}`),
      "Nilai Preferensi (Vi)",
    ],
  ];

  for (const row of saw.rankings) {
    rows.push([
      row.rank,
      row.code,
      row.name,
      ...row.weightedValues.map((v) => formatNum(v, 8)),
      formatNum(row.vi, 8),
    ]);
  }

  return toTsv(rows);
}
