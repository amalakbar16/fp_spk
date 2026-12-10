import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMatrixFromUpperPairs,
  closestSaatyValue,
  computeAhp,
  isValidSaatyValue,
  SAATY_SCALE_OPTIONS,
} from "../src/lib/ahp.ts";
import { calculateCameraScore } from "../src/lib/camera-score.ts";
import {
  buildAhpWeightsTsv,
  buildPairwiseMatrixTsv,
  buildQuestionnaireTsv,
  buildSawNormalizedTsv,
  buildSawRankingsTsv,
} from "../src/lib/excel-tsv.ts";
import { formatQuestionnaireLabel } from "../src/lib/format.ts";
import { computeRespondentResult } from "../src/lib/respondent-result.ts";
import {
  SEED_AHP_RESPONDENTS,
  SEED_ALTERNATIVES,
  SEED_CRITERIA,
} from "../src/lib/seed-data.ts";
import { computeSensitivity } from "../src/lib/sensitivity.ts";
import type { AhpRespondent, Alternative, Criterion } from "../src/lib/types.ts";

function buildCriteriaFixtures(): Criterion[] {
  return SEED_CRITERIA.map((c, idx) => ({
    id: idx + 1,
    ...c,
  }));
}

function buildAlternativesFixtures(): Alternative[] {
  return SEED_ALTERNATIVES.map((a, idx) => ({
    id: idx + 1,
    ...a,
  }));
}

function buildSeedRespondentFixtures(): AhpRespondent[] {
  const criteria = buildCriteriaFixtures();
  return SEED_AHP_RESPONDENTS.map((resp, idx) => ({
    id: idx + 1,
    code: resp.code,
    name: resp.name,
    role: resp.role,
    source: "admin",
    submittedAt: resp.submittedAt,
    upperPairs: resp.upperPairs,
    ahp: computeAhp(criteria, buildMatrixFromUpperPairs(criteria, resp.upperPairs)),
  }));
}

function assertClose(actual: number, expected: number, tolerance = 1e-7) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
}

test("Skor Kamera otomatis dan manual persis sama dengan data 30 alternatif Excel", () => {
  const expectedCameraScores: Record<string, number> = {
    A1: 68.33333333,
    A2: 69.66666667,
    A3: 69.66666667,
    A4: 28,
    A5: 84,
    A6: 55,
    A7: 51,
    A8: 75,
    A9: 65,
    A10: 65,
    A11: 75,
    A12: 66.33333333,
    A13: 57,
    A14: 84,
    A15: 53,
    A16: 65,
    A17: 55,
    A18: 66.33333333,
    A19: 30,
    A20: 55,
    A21: 63.66666667,
    A22: 75,
    A23: 69,
    A24: 75,
    A25: 63.66666667,
    A26: 65,
    A27: 65,
    A28: 20,
    A29: 20,
    A30: 20,
  };

  assert.equal(SEED_ALTERNATIVES.length, 30);
  for (const alt of SEED_ALTERNATIVES) {
    if (
      alt.camMainMp !== null &&
      alt.camUwMp !== null &&
      alt.camTeleMp !== null &&
      alt.camFrontMp !== null &&
      alt.camLens !== null &&
      alt.camOis !== null &&
      alt.camVideo !== null
    ) {
      const score = calculateCameraScore({
        camMainMp: alt.camMainMp,
        camUwMp: alt.camUwMp,
        camTeleMp: alt.camTeleMp,
        camFrontMp: alt.camFrontMp,
        camLens: alt.camLens,
        camOis: alt.camOis,
        camVideo: alt.camVideo,
      }).totalScore;
      assertClose(score, expectedCameraScores[alt.code], 1e-6);
    } else {
      assertClose(alt.cameraScore, expectedCameraScores[alt.code], 1e-6);
    }
  }
});

test("Seluruh responden seed awal lulus uji konsistensi AHP (CR <= 0,10)", () => {
  const respondents = buildSeedRespondentFixtures();
  assert.ok(respondents.length >= 1);
  for (const resp of respondents) {
    assert.ok(
      resp.ahp.isConsistent,
      `Responden seed ${resp.code} (${resp.name}) memiliki CR=${resp.ahp.cr}`
    );
    assert.ok(resp.ahp.cr <= 0.1);
  }
});

test("Perhitungan AHP dan SAW per individu untuk R1 (Vano)", () => {
  const criteria = buildCriteriaFixtures();
  const alternatives = buildAlternativesFixtures();
  const [vano] = buildSeedRespondentFixtures();

  assert.equal(vano.code, "R1");
  assert.equal(vano.name, "Vano");

  const expectedWeights = [
    0.06257765588991258,
    0.1549629306396744,
    0.11543585578114617,
    0.20577204798522553,
    0.036629491953129166,
    0.42462201775091213,
  ];
  vano.ahp.weights.forEach((w, idx) =>
    assertClose(w, expectedWeights[idx], 1e-8)
  );
  assertClose(
    vano.ahp.weights.reduce((acc, w) => acc + w, 0),
    1,
    1e-12
  );
  assertClose(vano.ahp.lambdaMax, 6.617237140912414, 1e-7);
  assertClose(vano.ahp.ci, 0.12344742818248289, 1e-7);
  assert.equal(vano.ahp.ri, 1.24);
  assertClose(vano.ahp.cr, 0.09955437756651846, 1e-7);
  assert.equal(vano.ahp.isConsistent, true);

  const result = computeRespondentResult(vano, criteria, alternatives);
  assert.equal(result.isConsistent, true);
  assert.equal(result.inconsistentReason, null);
  assert.ok(result.saw !== null);
  assert.equal(result.saw.rankings.length, 30);

  assert.equal(result.saw.rankings[0].code, "A22");
  assertClose(result.saw.rankings[0].vi, 0.9312531137558429, 1e-7);
  assert.equal(result.saw.rankings[1].code, "A11");
  assertClose(result.saw.rankings[1].vi, 0.9139561629951363, 1e-7);
  assert.equal(result.saw.rankings[29].code, "A28");
  assertClose(result.saw.rankings[29].vi, 0.14968344388849014, 1e-7);
});

test("Responden konsisten sintetis menghasilkan bobot & ranking SAW tersendiri sesuai preferensinya", () => {
  const criteria = buildCriteriaFixtures();
  const alternatives = buildAlternativesFixtures();

  // Preferensi: Harga (C1) mutlak lebih penting dibanding kriteria lain (CR = 0)
  const priceFirstPairs: Record<string, number> = {
    "C1:C2": 9,
    "C1:C3": 9,
    "C1:C4": 9,
    "C1:C5": 9,
    "C1:C6": 9,
    "C2:C3": 1,
    "C2:C4": 1,
    "C2:C5": 1,
    "C2:C6": 1,
    "C3:C4": 1,
    "C3:C5": 1,
    "C3:C6": 1,
    "C4:C5": 1,
    "C4:C6": 1,
    "C5:C6": 1,
  };
  const ahp = computeAhp(
    criteria,
    buildMatrixFromUpperPairs(criteria, priceFirstPairs)
  );
  assert.equal(ahp.isConsistent, true);
  assert.ok(ahp.cr <= 0.1);
  assert.ok(ahp.weights[0] > 0.6);

  const syntheticResp: AhpRespondent = {
    id: 99,
    code: "R99",
    name: "Responden Hemat",
    role: "Mahasiswa Aktif",
    source: "public",
    submittedAt: "2026-12-09 10:00:00",
    upperPairs: priceFirstPairs,
    ahp,
  };
  const result = computeRespondentResult(syntheticResp, criteria, alternatives);
  assert.ok(result.saw !== null);
  assert.equal(result.saw.rankings[0].code, "A10");
});

test("Responden dengan CR > 0,10 ditandai tidak konsisten dan SAW tidak dihitung", () => {
  const criteria = buildCriteriaFixtures();
  const alternatives = buildAlternativesFixtures();

  // Matriks Farrel dari studi awal yang terbukti CR = 0,3214 > 0,10
  const inconsistentPairs: Record<string, number> = {
    "C1:C2": 1 / 7,
    "C1:C3": 3,
    "C1:C4": 3,
    "C1:C5": 5,
    "C1:C6": 1,
    "C2:C3": 3,
    "C2:C4": 1,
    "C2:C5": 1,
    "C2:C6": 5,
    "C3:C4": 1,
    "C3:C5": 3,
    "C3:C6": 5,
    "C4:C5": 5,
    "C4:C6": 3,
    "C5:C6": 3,
  };

  const ahp = computeAhp(
    criteria,
    buildMatrixFromUpperPairs(criteria, inconsistentPairs)
  );
  assertClose(ahp.cr, 0.32143442, 1e-7);
  assert.equal(ahp.isConsistent, false);

  const invalidResp: AhpRespondent = {
    id: 1,
    code: "R1",
    name: "Farrel Ega Nur Royyan",
    role: "Mahasiswa Aktif",
    source: "admin",
    submittedAt: "2026-11-04 18:03:31",
    upperPairs: inconsistentPairs,
    ahp,
  };
  const result = computeRespondentResult(invalidResp, criteria, alternatives);
  assert.equal(result.isConsistent, false);
  assert.equal(result.saw, null);
  assert.ok(result.inconsistentReason !== null);
});

test("Format jawaban kuesioner dan validasi skala Saaty bekerja akurat", () => {
  assert.equal(formatQuestionnaireLabel(1), "Sama Penting (Skala 1)");
  assert.equal(formatQuestionnaireLabel(3), "Kriteria Pertama (Skala 3)");
  assert.equal(formatQuestionnaireLabel(9), "Kriteria Pertama (Skala 9)");
  assert.equal(formatQuestionnaireLabel(1 / 3), "Kriteria Kedua (Skala 3)");
  assert.equal(formatQuestionnaireLabel(1 / 7), "Kriteria Kedua (Skala 7)");

  assert.equal(SAATY_SCALE_OPTIONS.length, 9);
  assert.equal(isValidSaatyValue(1), true);
  assert.equal(isValidSaatyValue(1 / 7), true);
  assert.equal(isValidSaatyValue(9), true);
  assert.equal(isValidSaatyValue(2), false);
  assert.equal(isValidSaatyValue(4), false);
  assert.equal(isValidSaatyValue(1 / 2), false);
  assert.equal(isValidSaatyValue(0), false);
  assert.equal(isValidSaatyValue(-3), false);
  assert.equal(isValidSaatyValue(1.5), false);
  assert.equal(closestSaatyValue(2.1), 3);
  assert.equal(closestSaatyValue(0.45), 1 / 3);
});

test("Analisis sensitivitas menjaga total bobot = 1 menggunakan bobot individu", () => {
  const criteria = buildCriteriaFixtures();
  const alternatives = buildAlternativesFixtures();
  const [vano] = buildSeedRespondentFixtures();

  const res = computeSensitivity(
    criteria,
    alternatives,
    vano.ahp.weights,
    "C1",
    0.65
  );
  assertClose(res.weightSum, 1, 1e-12);
  assertClose(res.adjustedWeights[0], 0.65, 1e-12);
  assert.equal(res.winnerChanged, true);
  assert.equal(res.baseWinnerCode, "A22");
  assert.equal(res.newWinnerCode, "A10");
});

test("Ekspor TSV untuk Salin ke Excel menghasilkan baris dan kolom tab yang valid", () => {
  const criteria = buildCriteriaFixtures();
  const alternatives = buildAlternativesFixtures();
  const [vano] = buildSeedRespondentFixtures();
  const result = computeRespondentResult(vano, criteria, alternatives);
  assert.ok(result.saw !== null);

  const qLines = buildQuestionnaireTsv(vano, criteria).split("\n");
  assert.equal(qLines.length, 16); // header + 15 pasang
  assert.equal(qLines[0].split("\t").length, 6);

  const mLines = buildPairwiseMatrixTsv(criteria, vano.ahp).split("\n");
  assert.equal(mLines.length, 8); // header + 6 kriteria + total kolom
  assert.equal(mLines[0].split("\t").length, 7);

  const wLines = buildAhpWeightsTsv(criteria, vano.ahp).split("\n");
  assert.ok(wLines.some((line) => line.startsWith("CR\t")));

  const rLines = buildSawNormalizedTsv(result.saw).split("\n");
  assert.equal(rLines.length, 31); // header + 30 alternatif

  const rankLines = buildSawRankingsTsv(result.saw).split("\n");
  assert.equal(rankLines.length, 31);
  assert.ok(rankLines[1].startsWith("1\tA22\tPoco F7\t"));
});
